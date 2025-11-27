import React, { useState } from 'react';
import { useAuth } from './useAuth';
import { authenticate } from '../../api/auth';

const AdminLogin = () => {
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const { user, login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    const user = await authenticate(loginForm.username, loginForm.password);
    if (user) {
      login(user);
    } else {
      setLoginError('Неверный логин или пароль');
    }
  };

  if (user) {
    return null; 
  }

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-card">
        <h2>Вход в админ-панель</h2>
        <p>Доступ только для сотрудников MyGames</p>
        {loginError && <div className="admin-login-error">{loginError}</div>}
        <form onSubmit={handleLogin} className='form_login'>
          <div className="form-group">
            <label>Логин</label>
            <input
              type="text"
              value={loginForm.username}
              onChange={e => setLoginForm({ ...loginForm, username: e.target.value })}
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Пароль</label>
            <input
              type="password"
              value={loginForm.password}
              onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">Войти</button>
        </form>
        <div className="admin-login-hint">
          <small>Для демо: логин — <code>admin</code>, пароль — <code>123123</code></small>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;