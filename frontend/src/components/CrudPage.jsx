'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { getErrorMessage } from '@/src/api';
import {
  resources,
  unwrapList,
  getStoredUser,
  onlyVisibleTo,
  formatValue,
  displayValue,
  LOOKUPS,
  columnLabel,
  genderWords,
  toDateTimeLocal,
  fromDateTimeLocal
} from '@/src/resources';
import { checkBookingSchedule } from '@/src/bookingRules';
import RecordForm from './RecordForm';
import RecordDetails from './RecordDetails';

// Página de cadastro genérica: listar, ver detalhes, cadastrar, alterar e apagar.
// Cada entidade tem sua própria página em app/admin/<entidade>/page.jsx que usa este componente.
export default function CrudPage({ resource }) {
  const config = resources[resource];

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  // Nomes dos cadastros relacionados, por coluna: { space_id: { 2: 'Sala A' }, user_id: { 5: 'Maria' } }
  const [names, setNames] = useState({});

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem('gestao_usuario') || '{}');
      setIsAdmin(u.role === 'ADMIN');
      setCurrentUserId(u.id);
    } catch {}
  }, []);

  const podeCriar = isAdmin || resource === 'reservas';

  function podeGerenciarItem(item) {
    if (isAdmin) return true;
    if (resource === 'reservas') {
      const donoId = item.user_id ?? item.usuario_id ?? item.userId;
      return Number(donoId) === Number(currentUserId);
    }
    return false;
  }

  // READ (todos) — GET /<entidade>
  const load = useCallback(async () => {
    if (!config) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(config.endpoint);
      setItems(onlyVisibleTo(resource, unwrapList(data), getStoredUser()));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [config, resource]);

  useEffect(() => {
    load();
  }, [load]);

  // A API devolve só os IDs (space_id, user_id...). Busca os cadastros relacionados
  // para mostrar o nome no lugar do número. Se uma busca falhar, a coluna continua com o ID.
  useEffect(() => {
    if (!config) return;
    let cancelado = false;
    const colunas = config.columns.filter((c) => LOOKUPS[c]);
    Promise.all(
      colunas.map(async (coluna) => {
        try {
          const { data } = await api.get(LOOKUPS[coluna].endpoint);
          const mapa = Object.fromEntries(unwrapList(data).map((r) => [r.id, LOOKUPS[coluna].label(r)]));
          return [coluna, mapa];
        } catch {
          return [coluna, {}];
        }
      })
    ).then((entradas) => {
      if (!cancelado) setNames(Object.fromEntries(entradas));
    });
    return () => {
      cancelado = true;
    };
  }, [config]);

  // A busca também encontra pelos nomes exibidos (ex.: digitar o nome do espaço)
  const filtered = useMemo(
    () =>
      items.filter((item) => {
        const nomes = Object.keys(names).map((c) => names[c][item[c]] ?? '').join(' ');
        return `${JSON.stringify(item)} ${nomes}`.toLowerCase().includes(query.toLowerCase());
      }),
    [items, query, names]
  );

  if (!config) {
    return (
      <div className="empty-state">
        <h2>Cadastro não encontrado</h2>
        <p>Selecione uma opção no menu lateral.</p>
      </div>
    );
  }

  const g = genderWords(config);

  function startCreate() {
    setEditing(null);
    setDetail(null);
    setForm(
      Object.fromEntries(
        config.fields
          .filter((f) => (!f.createOnly || resource === 'usuarios') && !f.editOnly)
          .map((f) => [f.name, f.type === 'boolean' ? false : ''])
      )
    );
    setModal(true);
    setError('');
    setSuccess('');
  }

  function startEdit(item) {
    setEditing(item);
    setDetail(null);
    const next = {};
    config.fields.forEach((f) => {
      if (f.createOnly) return;
      let v = item[f.name] ?? '';
      if (f.type === 'datetime-local') v = toDateTimeLocal(v);
      next[f.name] = v;
    });
    setForm(next);
    setModal(true);
    setError('');
    setSuccess('');
  }

  // READ (um) — GET /<entidade>/:id
  async function openDetail(item) {
    setDetail(item);
    setDetailLoading(true);
    try {
      const { data } = await api.get(`${config.endpoint}/${item.id}`);
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        // só atualiza se o usuário ainda estiver vendo o mesmo registro
        setDetail((current) => (current && current.id === item.id ? data : current));
      }
    } catch {
      // se a busca por id falhar, mantém os dados que vieram da listagem
    } finally {
      setDetailLoading(false);
    }
  }

  function closeModal() {
    setModal(false);
    setEditing(null);
  }

  // CREATE — POST /<entidade>   |   UPDATE — PUT /<entidade>/:id
  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {};
      config.fields.forEach((f) => {
        if (f.createOnly && !form[f.name]) return;
        let value = form[f.name];
        if (f.type === 'number') value = value === '' ? undefined : Number(value);
        if (f.type === 'boolean') value = Boolean(value);
        if (f.type === 'select' && ['day_of_week'].includes(f.name)) value = Number(value);
        if (f.type === 'datetime-local' && value) value = fromDateTimeLocal(value);

        if (value !== undefined && value !== '') {
          payload[f.name] = value;
        } else if (f.type === 'boolean') {
          payload[f.name] = false;
        }
      });

      // Cliente sempre reserva em nome próprio (o campo "ID do usuário" fica escondido para ele)
      if (resource === 'reservas' && !isAdmin) {
        payload.user_id = Number(currentUserId);
      }

      // Reserva ativa (pendente ou aprovada) precisa caber no horário de funcionamento do espaço.
      // Rejeitar ou cancelar continua liberado, para o admin poder recusar reservas fora do horário.
      if (resource === 'reservas' && ['PENDING', 'APPROVED'].includes(payload.status ?? 'PENDING')) {
        const { data } = await api.get(resources.disponibilidades.endpoint);
        const problema = checkBookingSchedule(
          unwrapList(data),
          payload.space_id,
          new Date(payload.start_datetime),
          new Date(payload.end_datetime)
        );
        if (problema) {
          setError(problema);
          return;
        }
      }

      if (editing) {
        await api.put(`${config.endpoint}/${editing.id}`, payload);
      } else {
        await api.post(config.endpoint, payload);
      }

      closeModal();
      setSuccess(`${config.singular} ${editing ? g.atualizado : g.cadastrado} com sucesso.`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  // DELETE — DELETE /<entidade>/:id
  async function remove(item) {
    if (!window.confirm(`Deseja realmente excluir ${config.singular.toLowerCase()} #${item.id}?`)) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`${config.endpoint}/${item.id}`);
      setSuccess('Registro excluído com sucesso.');
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">GERENCIAMENTO</p>
          <h1>{config.title}</h1>
          <p className="muted">{config.description}.</p>
        </div>
        {podeCriar && (
          <button className="primary" onClick={startCreate}>
            ＋ {g.novo} {config.singular}
          </button>
        )}
      </div>

      {error && !modal && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <section className="table-card">
        <div className="table-toolbar">
          <div>
            <h2>Todos os registros</h2>
            <p>
              {filtered.length} {filtered.length === 1 ? 'registro encontrado' : 'registros encontrados'}
            </p>
          </div>
          <div className="search-box">
            <span>⌕</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar registro…"
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {config.columns.map((c) => (
                  <th key={c}>{columnLabel(c)}</th>
                ))}
                <th className="actions-head">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={config.columns.length + 1} className="table-message">
                    Carregando registros…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={config.columns.length + 1} className="table-message">
                    {items.length ? 'Nenhum resultado para sua busca.' : 'Nenhum registro cadastrado ainda.'}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    {config.columns.map((c) => (
                      <td key={c}>
                        {c === 'status' ? (
                          <span className={`pill ${String(item[c]).toLowerCase()}`}>
                            {formatValue(item[c])}
                          </span>
                        ) : c === 'is_active' || c === 'is_external_allowed' ? (
                          <span className={`pill ${item[c] ? 'active' : 'inactive'}`}>
                            {formatValue(item[c])}
                          </span>
                        ) : c === 'role' ? (
                          <span className="cell-value">{item[c] || '—'}</span>
                        ) : (
                          <span className="cell-value">{displayValue(item[c], c, names)}</span>
                        )}
                      </td>
                    ))}
                    <td>
                      <div className="actions">
                        <button title="Ver detalhes" onClick={() => openDetail(item)}>
                          ◉
                        </button>
                        {podeGerenciarItem(item) && (
                          <>
                            <button title="Editar" onClick={() => startEdit(item)}>
                              ✎
                            </button>
                            <button title="Excluir" className="danger-action" onClick={() => remove(item)}>
                              ⌫
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="table-foot">
          Exibindo {filtered.length} de {items.length} registros
        </div>
      </section>

      {modal && (
        <RecordForm
          config={config}
          editing={editing}
          isAdmin={isAdmin}
          form={form}
          setForm={setForm}
          error={error}
          saving={saving}
          onClose={closeModal}
          onSubmit={save}
        />
      )}

      {detail && (
        <RecordDetails
          config={config}
          detail={detail}
          names={names}
          loading={detailLoading}
          canManage={podeGerenciarItem(detail)}
          onClose={() => setDetail(null)}
          onEdit={startEdit}
        />
      )}
    </>
  );
}
