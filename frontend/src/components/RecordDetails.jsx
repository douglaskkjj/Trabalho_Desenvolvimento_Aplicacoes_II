'use client';

import { columnLabel, displayValue, genderWords } from '@/src/resources';

// Modal de detalhes de um registro (dados vindos de GET /<entidade>/:id)
// names: mapa { coluna: { id: nome } } para mostrar o nome no lugar do ID (ver LOOKUPS)
export default function RecordDetails({ config, detail, names, loading, canManage, onClose, onEdit }) {
  const g = genderWords(config);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="modal detail-modal">
        <div className="modal-head">
          <div>
            <p className="eyebrow">{loading ? 'CONSULTANDO…' : 'CONSULTA'}</p>
            <h2>Detalhes {g.artigo} {config.singular.toLowerCase()}</h2>
          </div>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="detail-grid">
          {Object.entries(detail)
            .filter(([k]) => k !== '__v' && k !== '_id' && k !== 'password_hash')
            .map(([k, v]) => (
              <div className="detail-item" key={k}>
                <small>{columnLabel(k)}</small>
                <b>{displayValue(v, k, names)}</b>
              </div>
            ))}
        </div>

        <div className="modal-actions">
          <button className="secondary" onClick={onClose}>
            Fechar
          </button>
          {canManage && (
            <button className="primary" onClick={() => onEdit(detail)}>
              Editar registro
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
