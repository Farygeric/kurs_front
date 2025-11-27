import React, { useState, useEffect } from 'react';
import { getMe, updateMyPassword } from '../../api/users';

const AdminSettings = () => {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    old_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      try {
        const data = await getMe();
        if (isMounted) {
          setUser(data);
        }
      } catch (err) {
        console.error('Failed to load user', err);
        alert('Не удалось загрузить профиль: ' + (err.message || 'ошибка'));
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (message.text) setMessage({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.new_password !== form.new_password_confirmation) {
      setMessage({ type: 'error', text: 'Пароли не совпадают' });
      return;
    }

    if (form.new_password.length < 6) {
      setMessage({ type: 'error', text: 'Новый пароль должен быть не менее 6 символов' });
      return;
    }

    setSaving(true);
    try {
      await updateMyPassword({
        old_password: form.old_password,
        new_password: form.new_password,
      });
      setMessage({ type: 'success', text: '✅ Пароль успешно обновлён' });
      setForm({ old_password: '', new_password: '', new_password_confirmation: '' });
    } catch (err) {
      const msg = err?.message || 'Неизвестная ошибка при смене пароля';
      setMessage({ type: 'error', text: `❌ ${msg}` });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-section">
        <div className="loading-spinner">⏳ Загрузка профиля...</div>
      </div>
    );
  }

  return (
    <div className="admin-section">
      <div className="admin-header">
        <h1>Настройки профиля</h1>
      </div>

      <div className="admin-form-card">
        <h3>Личные данные</h3>
        <div className="form-group">
          <label>Логин</label>
          <input type="text" value={user?.login || '—'} readOnly disabled />
        </div>
        <div className="form-group">
          <label>Роль</label>
          <input type="text" value={user?.role || '—'} readOnly disabled />
        </div>
      </div>

      <div className="admin-form-card">
        <h3>Смена пароля</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Текущий пароль <span style={{ color: '#ff4d4f' }}>*</span></label>
            <input
              type="password"
              name="old_password"
              value={form.old_password}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Новый пароль <span style={{ color: '#ff4d4f' }}>*</span></label>
            <input
              type="password"
              name="new_password"
              value={form.new_password}
              onChange={handleChange}
              minLength={6}
              required
            />
          </div>
          <div className="form-group">
            <label>Подтвердите новый пароль <span style={{ color: '#ff4d4f' }}>*</span></label>
            <input
              type="password"
              name="new_password_confirmation"
              value={form.new_password_confirmation}
              onChange={handleChange}
              required
            />
          </div>

          {message.text && (
            <div
              style={{
                padding: '10px',
                borderRadius: '6px',
                marginBottom: '16px',
                backgroundColor: message.type === 'success' ? '#2e5a2e' : '#5a2e2e',
                color: 'white',
                textAlign: 'center',
              }}
            >
              {message.text}
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setForm({ old_password: '', new_password: '', new_password_confirmation: '' });
                setMessage({ type: '', text: '' });
              }}
            >
              Сбросить
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? 'Сохранение…' : 'Сохранить пароль'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminSettings;