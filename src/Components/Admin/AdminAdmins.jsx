import React, { useState, useEffect, useMemo } from 'react';
import { getUsers, updateUser, deleteUser, createUser } from '../../api/users';

const AdminAdmins = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);

  const currentUserId = JSON.parse(localStorage.getItem('mygames_admin_user')).id;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoles, setSelectedRoles] = useState({
    admin: false,
    hr: false,
    tech: false,
    manager: false,
    pr: false,
  });

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const data = await getUsers();
        if (isMounted) {
          setUsers(data);
        }
      } catch (err) {
        console.error('Ошибка загрузки пользователей:', err);
        alert('Не удалось загрузить список пользователей');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);

    const filteredUsers = useMemo(() => {
        const anyRoleSelected = Object.values(selectedRoles).some(Boolean);

        return users.filter((user) => {
            const matchesSearch = user.login.toLowerCase().includes(searchQuery.toLowerCase());
            const roleMatch = !anyRoleSelected || selectedRoles[user.role];

            return matchesSearch && roleMatch;
        });
        }, [users, searchQuery, selectedRoles]);

    const toggleRole = (role) => {
        setSelectedRoles((prev) => ({
        ...prev,
        [role]: !prev[role],
        }));
    };

    const handleCreate = () => {
        setCreating({
        login: '',
        role_id: 1,
        password: '',
        });
    };

  const handleCreateChange = (field, value) => {
    setCreating((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveCreate = async () => {
    const { login, password, role_id } = creating;

    if (!login.trim()) {
      alert('Логин обязателен');
      return;
    }
    if (login.length > 50) {
      alert('Логин не должен превышать 50 символов');
      return;
    }
    if (!password || password.length < 6) {
      alert('Пароль обязателен и должен быть ≥6 символов');
      return;
    }
    if (!role_id) {
      alert('Выберите роль');
      return;
    }

    try {
      const newUser = await createUser({
        login: login.trim(),
        password: password,
        role_id: Number(role_id),
      });
      const updatedUsers = await getUsers();
      setUsers(updatedUsers);
      setCreating(null);
      alert('✅ Пользователь успешно добавлен');
    } catch (err) {
      console.error('Ошибка создания:', err);
      alert('❌ ' + (err.message || 'Ошибка при создании'));
    }
  };

  const handleEdit = (user) => {
    setEditing({
      id: user.id,
      role_id: user.role_id,
      password: '',
    });
  };

  const handleEditChange = (field, value) => {
    setEditing((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveEdit = async () => {
    if (!editing) return;

    try {
      const payload = { role_id: Number(editing.role_id) };
      if (editing.password) {
        payload.password = editing.password;
      }

      await updateUser(editing.id, payload);
      const updatedUsers = await getUsers();
      setUsers(updatedUsers);
      setEditing(null);
      alert('✅ Пользователь обновлён');
    } catch (err) {
      console.error('Ошибка обновления:', err);
      alert('❌ ' + (err.message || 'Ошибка при обновлении'));
    }
  };

  const handleDelete = async (id, login) => {
    if (!confirm(`Удалить пользователя "${login}"?`)) return;

    try {
      await deleteUser(id);
      const updatedUsers = await getUsers();
      setUsers(updatedUsers);
      alert('✅ Пользователь удалён');
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('❌ ' + (err.message || 'Ошибка при удалении'));
    }
  };

  const getRoleIdByName = (name) => {
    const map = { admin: 1, hr: 2, tech: 3, manager: 4, pr: 5 };
    return map[name] || 1;
  };

  const getRoleNameById = (id) => {
    const map = { 1: 'admin', 2: 'hr', 3: 'tech', 4: 'manager', 5: 'pr' };
    return map[id] || '—';
  };

  return (
    <div className="admin-section">
      <div className="admin-header">
        <h1>Администраторы и пользователи</h1>
      </div>

      <div className="filter-section">
        <div style={{ flexGrow: 1 }}>
          <input
            type="text"
            placeholder="Поиск по логину..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #444',
              background: '#25253a',
              color: '#f0f0f0',
            }}
          />
        </div>

        <div className="checkbox-group-admin" style={{ marginLeft: '16px' }}>
          {(['admin', 'hr', 'tech', 'manager', 'pr']).map((role) => (
            <label key={role}>
              <input
                type="checkbox"
                checked={selectedRoles[role]}
                onChange={() => toggleRole(role)}
              />
              {role}
            </label>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-spinner">⏳ Загрузка списка...</div>
      ) : (
        <div className="admin-list">
          <div
            className="admin-header"
            style={{ borderBottom: 'none', paddingBottom: 0, marginTop: '24px' }}
          >
            <h3 style={{ margin: 0, color: '#00a2ff' }}>
              Пользователи ({filteredUsers.length} из {users.length})
            </h3>
            <button className="btn btn-primary" onClick={handleCreate}>
              + Добавить администратора
            </button>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Логин</th>
                <th>Роль</th>
                <th className="td-settings">Редактировать</th>
                <th className="td-settings">Удалить</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td style={{ color: '#888', fontWeight: 500 }}>{u.id}</td>
                    <td>{u.login}</td>
                    <td>
                      <span
                        style={{
                          backgroundColor: 'rgba(0, 162, 255, 0.15)',
                          color: '#00a2ff',
                          padding: '4px 10px',
                          borderRadius: '20px',
                          fontSize: '0.85rem',
                        }}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="td-settings">
                      {console.log(u.id)}
                      {console.log(currentUserId)}
                      {u.id !== currentUserId ? (
                        <button
                          className="btn-icon"
                          title="Редактировать"
                          onClick={() => handleEdit(u)}
                        >
                          ✏️
                        </button>
                      ) : (
                        <span style={{ opacity: 0.3, marginLeft: '1vw'  }} title="Нельзя редактировать себя">—</span>
                      )}
                    </td>
                    <td className="td-settings">
                      {u.id !== currentUserId ? (
                        <button
                          className="btn-icon"
                          title="Удалить"
                          onClick={() => handleDelete(u.id, u.login)}
                        >
                          🗑
                        </button>
                      ) : (
                        <span style={{ opacity: 0.3, marginLeft: '1vw' }} title="Нельзя удалить себя">—</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: '#888' }}>
                    {users.length === 0 ? 'Нет пользователей' : 'Ничего не найдено'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {creating && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1001,
          }}
          onClick={() => setCreating(null)}
        >
          <div
            className="model-vacancy-content"
            onClick={(e) => e.stopPropagation()}
            style={{ width: '480px', padding: '24px' }}
          >
            <button className="modal-vacancy-close" onClick={() => setCreating(null)}>
              &times;
            </button>

            <h3 style={{ marginBottom: '20px', color: '#00a2ff' }}>Добавить нового пользователя</h3>

            <div className="form-group">
                <label>Логин <span style={{ color: '#ff4d4f' }}>*</span></label>
                <input
                    type="text"
                    value={creating.login}
                    onChange={(e) => handleCreateChange('login', e.target.value.slice(0, 255))} 
                    placeholder="example"
                    maxLength={255} 
                    required
                />
                <div
                    style={{
                    fontSize: '0.8rem',
                    color: creating.login.length > 255 ? '#ff4d4f' : '#999',
                    textAlign: 'right',
                    marginTop: '4px',
                    }}
                >
                    {creating.login.length}/255
                </div>
                </div>

            <div className="form-group">
              <label>Роль <span style={{ color: '#ff4d4f' }}>*</span></label>
              <select
                value={creating.role_id}
                onChange={(e) => handleCreateChange('role_id', Number(e.target.value))}
                className="status"
                required
              >
                <option value={1}>admin</option>
                <option value={2}>hr</option>
                <option value={3}>tech</option>
                <option value={4}>manager</option>
                <option value={5}>pr</option>
              </select>
            </div>

            <div className="form-group">
              <label>Пароль <span style={{ color: '#ff4d4f' }}>*</span></label>
              <input
                type="password"
                value={creating.password}
                onChange={(e) => handleCreateChange('password', e.target.value)}
                placeholder="●●●●●●"
                minLength={6}
                required
              />
            </div>

            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setCreating(null)}>
                Отмена
              </button>
              <button className="btn btn-primary" onClick={handleSaveCreate}>
                Создать
              </button>
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1001,
          }}
          onClick={() => setEditing(null)}
        >
          <div
            className="model-vacancy-content"
            onClick={(e) => e.stopPropagation()}
            style={{ width: '480px', padding: '24px' }}
          >
            <button className="modal-vacancy-close" onClick={() => setEditing(null)}>
              &times;
            </button>

            <h3 style={{ marginBottom: '20px', color: '#00a2ff' }}>
              Редактировать &laquo;{users.find((u) => u.id === editing.id)?.login}&raquo;
            </h3>

            <div className="form-group">
              <label>Роль</label>
              <select
                value={editing.role_id}
                onChange={(e) => handleEditChange('role_id', Number(e.target.value))}
                className="status"
              >
                <option value={1}>admin</option>
                <option value={2}>hr</option>
                <option value={3}>tech</option>
                <option value={4}>manager</option>
                <option value={5}>pr</option>
              </select>
            </div>

            <div className="form-group">
              <label>Новый пароль (опционально)</label>
              <input
                type="password"
                value={editing.password}
                onChange={(e) => handleEditChange('password', e.target.value)}
                placeholder="●●●●●● (можно оставить пустым)"
              />
            </div>

            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setEditing(null)}>
                Отмена
              </button>
              <button className="btn btn-primary" onClick={handleSaveEdit}>
                Сохранить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAdmins;