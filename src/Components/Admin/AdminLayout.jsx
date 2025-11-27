import React, { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './useAuth';
import './admin.css';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const canAccess = (tab) => {
    if (!user) return false;
    const accessRules = {
      admin: ['games', 'vacancies', 'applications', 'proposals', 'admins'],
      hr: ['vacancies', 'applications'],
      tech: ['games'],
      manager: ['proposals'],
      pr: ['proposals']
    };
    return accessRules[user.role]?.includes(tab) || false;
  };

  useEffect(() => {
    if (user && location.pathname === '/admin') {
      if (canAccess('games')) {
        navigate('/admin/games', { replace: true });
      } else if (canAccess('vacancies')) {
        navigate('/admin/vacancies', { replace: true });
      } else if (canAccess('applications')) {
        navigate('/admin/applications', { replace: true });
      } else if (canAccess('proposals')) {
        navigate('/admin/proposals', { replace: true });
      }
    }
  }, [user, location.pathname, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

    if (!user) {
      return <Outlet />;
    }

  if (user === null) {
    return (
      <main className="admin-main">
        <div style={{ padding: '40px', textAlign: 'center', color: '#aaa' }}>
          Инициализация сессии...
        </div>
      </main>
    );
  }


  return (
    <div className="admin-panel">
      <aside className="admin-sidebar">
        <h2 className="admin-logo">MyGames Admin</h2>
        <nav className="admin-nav">
          <a className="admin-nav-item" href="/">На главную страницу</a>
          {canAccess('games') && (
            <a
              className={`admin-nav-item ${location.pathname === '/admin/games' ? 'active' : ''}`}
              href="/admin/games"
            >
              Игры
            </a>
          )}
          {canAccess('vacancies') && (
            <a
              className={`admin-nav-item ${location.pathname === '/admin/vacancies' ? 'active' : ''}`}
              href="/admin/vacancies"
            >
              Вакансии
            </a>
          )}
          {canAccess('applications') && (
            <a
              className={`admin-nav-item ${location.pathname === '/admin/applications' ? 'active' : ''}`}
              href="/admin/applications"
            >
              Отклики
            </a>
          )}
          {canAccess('proposals') && (
            <a
              className={`admin-nav-item ${location.pathname === '/admin/proposals' ? 'active' : ''}`}
              href="/admin/proposals"
            >
              Предложения
            </a>
          )}
          {canAccess('admins') && (
            <a
              className={`admin-nav-item ${location.pathname === '/admin/admins' ? 'active' : ''}`}
              href="/admin/admins"
            >
              Администраторы
            </a>
          )}
            <a
              className={`admin-nav-item ${location.pathname === '/admin/settings' ? 'active' : ''}`}
              href="/admin/settings"
            >
              Настройки 
            </a>
        </nav>
        <div className="admin-logout">
          <button className="btn btn-secondary" onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;