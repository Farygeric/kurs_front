import { apiFetch } from './client.js';

export const authenticate = async (login, password) => {
  try {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    });

    localStorage.setItem('mygames_admin_token', data.token);
    localStorage.setItem('mygames_admin_user', JSON.stringify(data.user));
    return data.user;
  } catch (err) {
    console.error('Аутентификация не удалась:', err.message);
    return null;
  }
};

export const logout = async () => {
  const token = localStorage.getItem('mygames_admin_token');
  if (token) {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch (e) {
      console.warn('Не удалось отозвать токен на сервере:', e.message);
    }
  }
  localStorage.removeItem('mygames_admin_token');
  localStorage.removeItem('mygames_admin_user');
};