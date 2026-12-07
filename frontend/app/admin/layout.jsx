'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import NavAdmin, { adminLinks } from '@/src/components/NavAdmin';

export default function AdminLayout({ children }) {
  const router = useRouter(), path = usePathname();
  const [user, setUser] = useState(null), [ready, setReady] = useState(false), [open, setOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('gestao_token');
    if (!token) { router.replace('/login'); return; }
    try { setUser(JSON.parse(localStorage.getItem('gestao_usuario') || 'null')); } catch {}
    setReady(true);
  }, [router]);

  function logout() {
    localStorage.removeItem('gestao_token');
    localStorage.removeItem('gestao_usuario');
    router.replace('/login');
  }

  if (!ready) return <div className="loading-screen">Carregando painel…</div>;

  const isAdmin = user?.role === 'ADMIN';
  const links = adminLinks.filter(l => isAdmin || !l.adminOnly);

  return (
    <div className="app-shell">
      <NavAdmin
        links={links}
        path={path}
        open={open}
        user={user}
        isAdmin={isAdmin}
        onNavigate={() => setOpen(false)}
        onLogout={logout}
      />
      <div className="main-column">
        <header className="topbar">
          <button className="menu-toggle" onClick={() => setOpen(!open)}>☰</button>
          <div className="breadcrumb">
            Gestão de Espaços <span>/</span> <b>{links.find(l => l.key ? path.startsWith(`/admin/${l.key}`) : path === '/admin')?.label || 'Painel'}</b>
          </div>
          <div className="top-user"><span className="status-dot" /> Sistema operacional</div>
        </header>
        <main className="content">{children}</main>
        <footer className="footer">Gestão de Espaços <span>·</span> Projeto acadêmico — UNESC</footer>
      </div>
      {open && <button className="mobile-scrim" onClick={() => setOpen(false)} aria-label="Fechar menu" />}
    </div>
  );
}
