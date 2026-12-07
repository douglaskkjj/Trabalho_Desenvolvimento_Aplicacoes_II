'use client';

// Modal de cadastro / alteração de um registro
export default function RecordForm({ config, editing, isAdmin, form, setForm, error, saving, onClose, onSubmit }) {
  const visibleFields = config.fields.filter((f) => {
    if (editing && f.createOnly) return false;
    if (f.editOnly && (!editing || !isAdmin)) return false;
    if (f.adminOnly && !isAdmin) return false;
    return true;
  });

  function setField(name, value) {
    setForm({ ...form, [name]: value });
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="modal">
        <div className="modal-head">
          <div>
            <p className="eyebrow">{editing ? 'EDIÇÃO' : 'NOVO CADASTRO'}</p>
            <h2>{editing ? `Editar ${config.singular}` : `Cadastrar ${config.singular}`}</h2>
          </div>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="form-grid">
            {visibleFields.map((f) => (
              <label key={f.name} className={f.type === 'textarea' ? 'span-2' : ''}>
                {f.label}
                {f.type === 'boolean' ? (
                  <span className="toggle-line">
                    <input
                      type="checkbox"
                      checked={Boolean(form[f.name])}
                      onChange={(e) => setField(f.name, e.target.checked)}
                    />
                    <span>{form[f.name] ? 'Sim' : 'Não'}</span>
                  </span>
                ) : f.type === 'select' ? (
                  <select
                    required={f.required}
                    value={form[f.name] ?? ''}
                    onChange={(e) => setField(f.name, e.target.value)}
                  >
                    <option value="">Selecione…</option>
                    {f.options.map((o) => (
                      <option value={o.value} key={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea
                    required={f.required}
                    value={form[f.name] ?? ''}
                    onChange={(e) => setField(f.name, e.target.value)}
                    rows="3"
                  />
                ) : (
                  <input
                    type={f.type || 'text'}
                    required={f.required}
                    min={f.min}
                    value={form[f.name] ?? ''}
                    onChange={(e) => setField(f.name, e.target.value)}
                    placeholder={
                      f.type === 'password'
                        ? 'Crie uma senha segura'
                        : `Informe ${f.label.toLowerCase()}`
                    }
                  />
                )}
              </label>
            ))}
          </div>

          {error && <div className="alert error">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="secondary" onClick={onClose}>
              Cancelar
            </button>
            <button className="primary" disabled={saving}>
              {saving ? 'Salvando…' : 'Salvar cadastro'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
