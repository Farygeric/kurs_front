import React, { useState, useEffect } from 'react';
import './admin.css';
import { useNavigate } from 'react-router-dom';

import {
  initDataCache, getDepartments,
  getGames, createGame, updateGame, deleteGame,
  getVacancies, createVacancy, updateVacancy, deleteVacancy,
  getApplications, getProposals,
  exportApplicationsToCSV, exportProposalsToCSV,
  updateApplicationStatus, updateProposalStatus,
  deleteApplication, deleteProposal,
  authenticate
} from '../../DataApi.js';

const AdminPanel = () => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('mygames_admin_user');
    return saved ? JSON.parse(saved) : null;
  });
  useEffect(() => {
    if (user) {
      localStorage.setItem('mygames_admin_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('mygames_admin_user');
    }
  }, [user]);


  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [games, setGames] = useState([]);
  const [vacancies, setVacancies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [activeTab, setActiveTab] = useState(() => {
    const u = JSON.parse(localStorage.getItem('mygames_admin_user') || 'null');
    if (!u) return 'games';
    const role = u.role;
    const accessRules = {
      admin: 'games',
      hr: 'vacancies',
      tech: 'vacancies',
      manager: 'proposals'
    };
    return accessRules[role] || 'games';
  });

  const [newDepartment, setNewDepartment] = useState('');

  const [gameForm, setGameForm] = useState({
    id: null,
    name: '',
    platforms: [],
    genres: [],
    trailer_link: '',
    about_game: '',
    coverFile: null,
    screenshotFiles: [],
    existingMain: '',
    existingScreens: [],
    deletedScreens: []
  });

  const [editingGameId, setEditingGameId] = useState(null);

  const [vacancyForm, setVacancyForm] = useState({
    id: null,
    name: '',
    department: '',
    responsibilities: [],
    requirements: [],
    conditions: [],
    status: 'active'
  });
  const [editingVacancyId, setEditingVacancyId] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      await initDataCache();
      const [g, v, a, p, d] = await Promise.all([
        getGames(),
        getVacancies(),
        getApplications(),
        getProposals(),
        getDepartments(),
      ]);
      setGames(g);
      setVacancies(v);
      setApplications(a);
      setProposals(p);
      setDepartments(d);
    };
    init();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    const user = await authenticate(loginForm.username, loginForm.password);
    if (user) {
      setUser(user);
      setLoginError('');
    } else {
      setLoginError('Неверный логин или пароль');
    }
    const firstAllowed = ['games', 'vacancies', 'applications', 'proposals'].find(tab => canAccess(tab));
    if (firstAllowed) {
      setActiveTab(firstAllowed);
    }
  };

  const handleLogout = () => {
    setUser(null); 
    navigate('/');
  };

  const canAccess = (tab) => {
    if (!user) return false;

    const role = user.role;

    const accessRules = {
      admin: ['games', 'vacancies', 'applications', 'proposals'],
      hr: ['vacancies', 'applications', 'proposals'],
      tech: ['vacancies'],
      manager: ['proposals']
    };

    return accessRules[role]?.includes(tab) || false;
  };


  const handleGameChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox' && (name === 'platforms' || name === 'genres')) {
      setGameForm(prev => {
        const arr = [...prev[name]];
        if (checked) {
          if (!arr.includes(value)) arr.push(value);
        } else {
          const idx = arr.indexOf(value);
          if (idx > -1) arr.splice(idx, 1);
        }
        return { ...prev, [name]: arr };
      });
    } else {
      setGameForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const saveGame = async () => {
    const { name, platforms, genres, trailer_link, about_game } = gameForm;

    if (!name.trim() || name.length > 50) {
      alert('Название обязательно и ≤50 символов');
      return;
    }
    if (platforms.length === 0) {
      alert('Выберите хотя бы одну платформу');
      return;
    }
    if (genres.length === 0) {
      alert('Выберите хотя бы один жанр');
      return;
    }

    try {
      const gameData = { name, platforms, genres, trailer_link, about_game };

      const coverToUpload = gameForm.coverFile === 'DELETE' ? null : gameForm.coverFile;
      const newFiles = gameForm.screenshotFiles.filter(f => !f.isExisting);
      const remainingExisting = gameForm.screenshotFiles
        .filter(f => f.isExisting)
        .map(f => f.preview);

      if (editingGameId) {
        await updateGame(
          editingGameId,
          gameData,
          coverToUpload,
          newFiles,
          gameForm.coverFile === 'DELETE',
          gameForm.deletedScreens,
          remainingExisting
        );
      } else {
        await createGame(gameData, coverToUpload, newFiles);
      }

      const updatedGames = await getGames();
      setGames(updatedGames);
      resetGameForm();
      alert(editingGameId ? 'Игра обновлена' : 'Игра добавлена');
    } catch (err) {
      console.error(err);
      alert('Ошибка сохранения игры');
    }
  };

  const editGame = (id) => {
    const game = games.find(g => g.id === id);
    if (!game) return;

    const existingScreensAsStubs = (game.game_images || []).map((url, i) => ({
      name: `screen_${i + 1}.jpg`,
      preview: url,
      isExisting: true
    }));

    setGameForm({
      id: game.id,
      name: game.name,
      platforms: game.platforms || [],
      genres: game.genres || [],
      trailer_link: game.trailer_link || '',
      about_game: game.about_game || '',
      coverFile: null,
      screenshotFiles: existingScreensAsStubs,
      existingMain: game.main_image || '',
      existingScreens: game.game_images || [],
      deletedScreens: []
    });
    setEditingGameId(id);
    setActiveTab('games');
  };

  const deleteGameHandler = async (id) => {
    if (!confirm('Удалить игру? Это действие нельзя отменить.')) return;
    try {
      await deleteGame(id);
      const updated = await getGames();
      setGames(updated);
    } catch (err) {
      alert('Ошибка удаления');
    }
  };

  const resetGameForm = () => {
    setGameForm({
      id: null,
      name: '',
      platforms: [],
      genres: [],
      trailer_link: '',
      about_game: '',
      coverFile: null,
      screenshotFiles: [],
      existingMain: '',
      existingScreens: [],
      deletedScreens: []
    });
    setEditingGameId(null);
  };

  const removeCover = () => setGameForm(prev => ({ ...prev, coverFile: null }));

  const removeScreenshot = (index) => {
    setGameForm(prev => {
      const newScreens = [...prev.screenshotFiles];
      const removed = newScreens.splice(index, 1)[0];

      const deletedUrls = removed && removed.isExisting
        ? [...(prev.deletedScreens || []), removed.preview]
        : prev.deletedScreens;

      return { ...prev, screenshotFiles: newScreens, deletedScreens: deletedUrls };
    });
  };

  // === Vacancies ===
  const handleVacancyChange = (e) => {
    const { name, value } = e.target;
    setVacancyForm(prev => ({ ...prev, [name]: value }));
  };

  const handleListChange = (field, values) => {
    setVacancyForm(prev => ({ ...prev, [field]: values }));
  };

  const saveVacancy = async () => {
    const { name, department } = vacancyForm;
    if (!name.trim() || name.length > 50) {
      alert('Название вакансии обязательно и ≤50 символов');
      return;
    }
    if (!department) {
      alert('Выберите отдел');
      return;
    }

    try {
      const data = {
        name: vacancyForm.name,
        department_id: Number(vacancyForm.department),
        responsibilities: vacancyForm.responsibilities || [],
        requirements: vacancyForm.requirements || [],
        conditions: vacancyForm.conditions || [],
        status: 'active'
      };

      if (editingVacancyId) {
        await updateVacancy(editingVacancyId, data);
      } else {
        await createVacancy(data);
      }

      const updated = await getVacancies();
      setVacancies(updated);
      resetVacancyForm();
      alert(editingVacancyId ? 'Вакансия обновлена' : 'Вакансия добавлена');
    } catch (err) {
      console.error(err);
      alert('Ошибка сохранения вакансии');
    }
  };

  const editVacancy = (id) => {
    const v = vacancies.find(v => v.id === id);
    if (!v) return;

    setVacancyForm({
      id: v.id,
      name: v.name,
      department: v.department_id, // ← только ID
      responsibilities: v.responsibilities || [],
      requirements: v.requirements || [],
      conditions: v.conditions || [],
      status: v.status || 'active'
    });
    setEditingVacancyId(id);
    setActiveTab('vacancies');
  };

  const deleteVacancyHandler = async (id) => {
    if (!confirm('Удалить вакансию?')) return;
    try {
      await deleteVacancy(id);
      const updated = await getVacancies();
      setVacancies(updated);
    } catch (err) {
      alert('Ошибка удаления');
    }
  };

  const resetVacancyForm = () => {
    setVacancyForm({
      id: null,
      name: '',
      department: '',
      responsibilities: [],
      requirements: [],
      conditions: [],
      status: 'active'
    });
    setEditingVacancyId(null);
  };

  const addDepartment = () => {
    if (!newDepartment.trim() || newDepartment.length > 20) return;
    const exists = departments.some(d => d.name === newDepartment);
    if (exists) return alert('Такой отдел уже есть');

    const newDep = { id: Math.max(0, ...departments.map(d => d.id)) + 1, name: newDepartment.trim() };
    const updated = [...departments, newDep];
    setDepartments(updated);
    setNewDepartment('');
  };

  const getDepartmentName = (id) => {
    const dep = departments.find(d => d.id === id);
    return dep ? dep.name : '—';
  };

  const updateAppStatus = async (id, status) => {
    try {
      await updateApplicationStatus(id, status);
      const updated = await getApplications();
      setApplications(updated);
    } catch (err) {
      alert('Ошибка обновления статуса');
    }
  };

  const updatePropStatus = async (id, status) => {
    try {
      await updateProposalStatus(id, status);
      const updated = await getProposals();
      setProposals(updated);
    } catch (err) {
      alert('Ошибка обновления статуса');
    }
  };

  const handleExportApps = () => exportApplicationsToCSV();
  const handleExportProps = () => exportProposalsToCSV();

  const deleteApplicationHandler = async (id) => {
    if (!confirm('Удалить отклик?')) return;
    try {
      await deleteApplication(id);
      const updated = await getApplications();
      setApplications(updated);
    } catch (err) {
      alert('Ошибка удаления');
    }
  };

  const deleteProposalHandler = async (id) => {
    if (!confirm('Удалить предложение?')) return;
    try {
      await deleteProposal(id);
      const updated = await getProposals();
      setProposals(updated);
    } catch (err) {
      alert('Ошибка удаления');
    }
  };

  if (!user) {
    return (
      <div className="admin-login-wrapper">
        <div className="admin-login-card">
          <h2>Вход в админ-панель</h2>
          <p>Доступ только для сотрудников MyGames</p>
          {loginError && <div className="admin-login-error">{loginError}</div>}
          <form onSubmit={handleLogin}>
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
  }

  return (
    <div className="admin-panel">
      <aside className="admin-sidebar">
        <h2 className="admin-logo">MyGames Admin</h2>
        <nav className="admin-nav">
          <a className="admin-nav-item" href="/">На главную страницу</a>
          {canAccess('games') && (
            <button
              className={`admin-nav-item ${activeTab === 'games' ? 'active' : ''}`}
              onClick={() => setActiveTab('games')}
            > 
              🎮 Игры ({games.length})
            </button>
          )}
          {canAccess('vacancies') && (
            <button
              className={`admin-nav-item ${activeTab === 'vacancies' ? 'active' : ''}`}
              onClick={() => setActiveTab('vacancies')}
            >
              👥 Вакансии ({vacancies.length})
            </button>
          )}
          {canAccess('applications') && (
            <button
              className={`admin-nav-item ${activeTab === 'applications' ? 'active' : ''}`}
              onClick={() => setActiveTab('applications')}
            >
              📩 Отклики ({applications.length})
            </button>
          )}
          {canAccess('proposals') && (
            <button
              className={`admin-nav-item ${activeTab === 'proposals' ? 'active' : ''}`}
              onClick={() => setActiveTab('proposals')}
            >
              💼 Предложения ({proposals.length})
            </button>
          )}
        </nav>
        <div className="admin-logout">
          <button className="btn btn-secondary" onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {activeTab === 'games' && (
          <div className="admin-section">
            <div className="admin-header">
              <h1>Управление играми</h1>
            </div>

            <div className="admin-form-card">
              <h3>{editingGameId ? 'Редактировать игру' : 'Новая игра'}</h3>

              <div className="form-group">
                <label>Название (≤50)</label>
                <input
                  type="text"
                  name="name"
                  value={gameForm.name}
                  onChange={handleGameChange}
                  maxLength="50"
                  required
                />
              </div>

              <div className="form-group">
                <label>Обложка (main_image)</label>
                <div className="file-upload-admin">
                  <label htmlFor="cover-upload" className="file-label">
                    <input
                      type="file"
                      id="cover-upload"
                      accept="image/*"
                      onChange={(e) => setGameForm(prev => ({ ...prev, coverFile: e.target.files[0] }))}
                    />
                    {gameForm.coverFile ? gameForm.coverFile.name : 'Выберите файл (до 5 МБ)'}
                  </label>
                  {gameForm.coverFile && (
                    <div className="file-preview with-remove">
                      <img src={URL.createObjectURL(gameForm.coverFile)} alt="Обложка" />
                      <button type="button" className="remove-btn" onClick={removeCover}>×</button>
                    </div>
                  )}
                </div>
                {editingGameId && gameForm.existingMain && !gameForm.coverFile && (
                  <div className="existing-image with-remove">
                    <small>Текущая обложка:</small>
                    <div className="img-wrapper">
                      <img src={gameForm.existingMain} alt="Текущая обложка" />
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => setGameForm(prev => ({ ...prev, coverFile: 'DELETE' }))}
                      >×</button>
                    </div>
                  </div>
                )}
              </div>


              <div className="form-group">
                <label>Скриншоты (до 6 шт., до 5 МБ каждый)</label>
                <div className="file-upload-admin multi">
                  <label htmlFor="screens-upload" className="file-label">
                    <input
                      type="file"
                      id="screens-upload"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files).slice(0, 6);
                        setGameForm(prev => ({ ...prev, screenshotFiles: files }));
                      }}
                    />
                    {gameForm.screenshotFiles.length > 0
                      ? `Выбрано: ${gameForm.screenshotFiles.length} файл(ов)`
                      : 'Выбрать до 6 изображений'}
                  </label>
                </div>
                {gameForm.screenshotFiles.length > 0 && (
                  <div className="screens-preview">
                    {gameForm.screenshotFiles.map((item, i) => (
                      <div key={i} className="with-remove">
                        <div className="screen-thumb">
                          <img
                            src={item.isExisting ? item.preview : URL.createObjectURL(item)}
                            alt={`Скрин ${i + 1}`}
                          />
                          <span>{item.name}</span>
                        </div>
                        <button
                          type="button"
                          className="remove-btn sm"
                          onClick={() => removeScreenshot(i)}
                        >×</button>
                      </div>
                    ))}
                  </div>
                )}
                {editingGameId && gameForm.existingScreens && gameForm.existingScreens.length > 0 && (
                  <div className="existing-screens">
                    <small>Текущие скриншоты:</small>
                    <div className="screens-grid">
                      {gameForm.existingScreens.map((src, i) => (
                        <img key={i} src={src} alt={`Скрин ${i + 1}`} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Платформы *</label>
                <div className="checkbox-group-admin">
                  {['PC', 'Mobile'].map(p => (
                    <label key={p}>
                      <input
                        type="checkbox"
                        name="platforms"
                        value={p}
                        checked={gameForm.platforms.includes(p)}
                        onChange={handleGameChange}
                      />
                      {p}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Жанры * (≥1)</label>
                <div className="checkbox-group-admin">
                  {['Стратегия', '2D', 'RPG', 'Аркада', 'Гонки', 'Платформер', 'Казуальная', 'ММО', 'Головоломка', 'Симулятор'].map(g => (
                    <label key={g}>
                      <input
                        type="checkbox"
                        name="genres"
                        value={g}
                        checked={gameForm.genres.includes(g)}
                        onChange={handleGameChange}
                      />
                      {g}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Ссылка на трейлер (YouTube)</label>
                <input
                  type="url"
                  name="trailer_link"
                  placeholder="https://youtube.com/..."
                  value={gameForm.trailer_link}
                  onChange={handleGameChange}
                />
              </div>

              <div className="form-group">
                <label>Описание игры (about_game)</label>
                <textarea
                  name="about_game"
                  value={gameForm.about_game}
                  onChange={handleGameChange}
                  rows="4"
                  required
                />
              </div>

              <div className="form-actions">
                <button className="btn btn-secondary" onClick={resetGameForm}>Отмена</button>
                <button className="btn btn-primary" onClick={saveGame}>
                  {editingGameId ? 'Сохранить' : 'Добавить'}
                </button>
              </div>
            </div>

            <div className="admin-list">
              <h3>Список игр ({games.length})</h3>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Название</th>
                    <th>Платформы</th>
                    <th>Жанры</th>
                    <th>Скриншотов</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {games.map(game => (
                    <tr key={game.id}>
                      <td>{game.id}</td>
                      <td>{game.name}</td>
                      <td>{(game.platforms || []).join(', ')}</td>
                      <td>{(game.genres || []).join(', ')}</td>
                      <td>{(game.game_images || []).length}</td>
                      <td className='td-settings'>
                        <button className="btn-icon" onClick={() => editGame(game.id)}>✏️</button>
                        <button className="btn-icon" onClick={() => deleteGameHandler(game.id)}>🗑</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'vacancies' && (
          <div className="admin-section">
            <div className="admin-header">
              <h1>Управление вакансиями</h1>
            </div>

            <div className="admin-form-card">
              <h3>{editingVacancyId ? 'Редактировать вакансию' : 'Новая вакансия'}</h3>
              <div className="form-group">
                <label>Название (≤50)</label>
                <input
                  type="text"
                  name="name"
                  value={vacancyForm.name}
                  onChange={handleVacancyChange}
                  maxLength="50"
                  required
                />
              </div>
              <div className="form-group">
                <label>Отдел</label>
                <select
                  name="department"
                  value={vacancyForm.department}
                  onChange={handleVacancyChange}
                  required
                >
                  <option value="">— Выберите —</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <div className="add-department">
                  <input
                    type="text"
                    value={newDepartment}
                    onChange={e => setNewDepartment(e.target.value)}
                    placeholder="Новый отдел (≤20)"
                    maxLength="20"
                  />
                  <button className="btn-icon" onClick={addDepartment}>➕</button>
                </div>
              </div>
              <div className="form-group">
                <label>Обязанности (по одной на строку)</label>
                <textarea
                  placeholder="Каждая строка — одно требование"
                  value={(vacancyForm.responsibilities || []).join('\n')}
                  onChange={e => handleListChange('responsibilities', e.target.value.split('\n').filter(s => s.trim()))}
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Требования</label>
                <textarea
                  placeholder="Каждая строка — один пункт"
                  value={(vacancyForm.requirements || []).join('\n')}
                  onChange={e => handleListChange('requirements', e.target.value.split('\n').filter(s => s.trim()))}
                  rows="4"
                />
              </div>
              <div className="form-group">
                <label>Условия</label>
                <textarea
                  placeholder="Каждая строка — один бенефит"
                  value={(vacancyForm.conditions || []).join('\n')}
                  onChange={e => handleListChange('conditions', e.target.value.split('\n').filter(s => s.trim()))}
                  rows="3"
                />
              </div>

              <div className="form-actions">
                <button className="btn btn-secondary" onClick={resetVacancyForm}>Отмена</button>
                <button className="btn btn-primary" onClick={saveVacancy}>
                  {editingVacancyId ? 'Сохранить' : 'Добавить'}
                </button>
              </div>
            </div>

            <div className="admin-list">
              <h3>Список вакансий ({vacancies.length})</h3>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Вакансия</th>
                    <th>Отдел</th>
                    <th>Статус</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {vacancies.map(v => (
                    <tr key={v.id}>
                      <td>{v.id}</td>
                      <td>{v.name}</td>
                      <td>{getDepartmentName(v.department_id)}</td>
                      <td>{v.status || 'active'}</td>
                      <td>
                        <button className="btn-icon" onClick={() => editVacancy(v.id)}>✏️</button>
                        <button className="btn-icon" onClick={() => deleteVacancyHandler(v.id)}>🗑</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === 'applications' && (
          <div className="admin-section">
            <div className="admin-header">
              <h1>Отклики на вакансии</h1>
              <button className="btn btn-secondary" onClick={handleExportApps}>
                📥 Экспорт в CSV
              </button>
            </div>
            <div className="admin-list">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Имя</th>
                    <th>Email</th>
                    <th>Вакансия</th>
                    <th>Телефон</th>
                    <th>Резюме</th>
                    <th>Статус</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map(a => (
                    <tr key={a.id}>
                      <td>{a.id}</td>
                      <td>{a.name}</td>
                      <td>{a.email}</td>
                      <td>{a.vacancy_id} (ID)</td>
                      <td>{a.phone}</td>
                      <td><a href={a.resume} target="_blank" rel="noopener noreferrer">📄</a></td>
                      <td>
                        <select
                          value={a.status || 'новый'}
                          onChange={e => updateAppStatus(a.id, e.target.value)}
                          className={`status-${(a.status || 'новый').replace(/\s/g, '-')}`}
                        >
                          <option value="новый">новый</option>
                          <option value="в работе">в работе</option>
                          <option value="закрыт">закрыт</option>
                        </select>
                      </td>
                      <td>
                        <button className="btn-icon" onClick={() => deleteApplicationHandler(a.id)}>🗑</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Proposals Tab */}
        {activeTab === 'proposals' && (
          <div className="admin-section">
            <div className="admin-header">
              <h1>Деловые предложения</h1>
              <button className="btn btn-secondary" onClick={handleExportProps}>
                📥 Экспорт в CSV
              </button>
            </div>
            <div className="admin-list">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Имя</th>
                    <th>Email</th>
                    <th>Тема</th>
                    <th>Файл</th>
                    <th>Согласие</th>
                    <th>Статус</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {proposals.map(p => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td>{p.email}</td>
                      <td>{p.subject}</td>
                      <td><a href={p.file_src} target="_blank" rel="noopener noreferrer">📎</a></td>
                      <td>{p.privacy_agreement ? '✅' : '❌'}</td>
                      <td>
                        <select
                          value={p.status || 'новый'}
                          onChange={e => updatePropStatus(p.id, e.target.value)}
                          className={`status-${(p.status || 'новый').replace(/\s/g, '-')}`}
                        >
                          <option value="новый">новый</option>
                          <option value="в работе">в работе</option>
                          <option value="закрыт">закрыт</option>
                        </select>
                      </td>
                      <td>
                        <button className="btn-icon" onClick={() => deleteProposalHandler(p.id)}>🗑</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPanel;
 