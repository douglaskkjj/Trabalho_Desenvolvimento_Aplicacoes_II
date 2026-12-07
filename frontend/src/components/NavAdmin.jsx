'use client';

// Itens do menu do Admin. adminOnly = visível apenas para o perfil ADMIN.
export const adminLinks = [
  { key: '', label: 'Visão geral', icon: '▦', adminOnly: false },
  { key: 'empresas', label: 'Empresas', icon: '▤', adminOnly: true },
  { key: 'espacos', label: 'Espaços', icon: '⌂', adminOnly: false },
  { key: 'disponibilidades', label: 'Disponibilidades', icon: '◷', adminOnly: false },
  { key: 'reservas', label: 'Reservas', icon: '▣', adminOnly: false },
  { key: 'usuarios', label: 'Usuários', icon: '♙', adminOnly: true }
];

export function isLinkActive(link, path) {
  return link.key ? path === `/admin/${link.key}` : path === '/admin';
}

// Menu lateral do painel administrativo
export default function NavAdmin({ links, path, open, user, isAdmin, onNavigate, onLogout }) {
  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="side-brand">
        <div className="brand-mark small">GE<span>•</span></div>
        <div>
          <b>Gestão de Espaços</b>
          <small>{isAdmin ? 'Painel administrativo' : 'Portal do cliente'}</small>
        </div>
      </div>
      <div className="nav-caption">MENU PRINCIPAL</div>
      <nav>
        {links.map((l) => (
          <a
            key={l.key}
            href={l.key ? `/admin/${l.key}` : '/admin'}
            className={isLinkActive(l, path) ? 'nav-link active' : 'nav-link'}
            onClick={onNavigate}
          >
            <span className="nav-icon">{l.icon}</span>
            {l.label}
            {isLinkActive(l, path) && <i />}
          </a>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card">
          <span>✦</span>
          <b>Precisa de ajuda?</b>
          <p>Consulte a documentação da API.</p>
          <a href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api-docs`} target="_blank" rel="noreferrer">Abrir Swagger ↗</a>
        </div>
        <div className="profile">
          <div className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <div className="profile-info">
            <b>{user?.name || 'Usuário'}</b>
            <small>{user?.role || 'Conta'}</small>
          </div>
          <button className="logout" onClick={onLogout} title="Sair">↪</button>
        </div>
      </div>
    </aside>
  );
}
