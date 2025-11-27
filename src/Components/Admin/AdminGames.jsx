import React, { useState, useEffect } from 'react';
import {
  getGames, createGame, updateGame, deleteGame, getGameData
} from '../../api/games';

import { getDepartments } from '../../api/departments';

const AdminGames = () => {
  const [loading, setLoading] = useState(true); 
  const [games, setGames] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [viewingGame, setViewingGame] = useState(null);
  const [mode, setMode] = useState('list'); 

  const [gameForm, setGameForm] = useState({
    id: null,
    name: '',
    platforms: [],
    genres: [],
    trailer_link: '',
    about_game: '',
    coverFile: null,
    screenshotFiles: [],
    links: [],
  });

  const addLink = () => {
    setGameForm(prev => ({
      ...prev,
      links: [...prev.links, { url: '', label: '' }]
    }));
  };

  const removeLink = (index) => {
    setGameForm(prev => {
      const newLinks = [...prev.links];
      newLinks.splice(index, 1);
      return { ...prev, links: newLinks };
    });
  };

  const handleLinkChange = (index, field, value) => {
    setGameForm(prev => {
      const newLinks = [...prev.links];
      newLinks[index] = { ...newLinks[index], [field]: value };
      return { ...prev, links: newLinks };
    });
  };
  
  const [editingGameId, setEditingGameId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true); 
      try {
        const [g, d] = await Promise.all([getGames(), getDepartments()]);
        if (isMounted) {
          setGames(g);
          setDepartments(d);
        }
      } catch (err) {
        console.error('Ошибка загрузки данных:', err);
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
    const { name, platforms, genres, trailer_link, about_game, coverFile, screenshotFiles, links } = gameForm;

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

    if(trailer_link.startsWith("https://youtube.com/")){
      alert("Ссылка на YouTube не корректна");
      return;
    }

    if(about_game.length>200){
      alert("Слишком длинное описание")
      return;
    }

    try {
      const gameData = { name, platforms, genres, trailer_link, about_game, links };

      if (editingGameId) {
        const remainingScreenIds = screenshotFiles
          .filter(f => f.isExisting && f.id)
          .map(f => f.id);

        const newScreenshots = screenshotFiles.filter(f => !f.isExisting && f.file);
        
        const deleteCover = coverFile === null;
        
        const newCover = coverFile && !coverFile.isExisting && coverFile.file ? coverFile : null;
        
        await updateGame(
          editingGameId,
          gameData,
          newCover, 
          newScreenshots.map(f => f.file),
          deleteCover,
          remainingScreenIds
        );
      } else {
        await createGame(
          gameData,
          coverFile?.file ? coverFile : null,
          screenshotFiles.filter(f => !f.isExisting && f.file).map(f => f.file)
        );
      }

      const updatedGames = await getGames();
      setGames(updatedGames);
      resetGameForm();
      setMode('list');
      alert(editingGameId ? 'Игра обновлена' : 'Игра добавлена');
    } catch (err) {
      console.error('Save game error:', err);
      alert('Ошибка сохранения игры: ' + (err.message || 'неизвестная'));
    }
  };

  const editGame = (id) => {
    const game = games.find(g => g.id === id);
    if (!game) return;

    const existingScreens = (game.screenshots || []).map(img => ({
      id: img.id,
      url: img.url || `/storage/${img.path}`,
      name: `screen_${img.id}.jpg`,
      isExisting: true
    }));

    const existingMain = game.main_image
      ? {
          id: game.main_image.id,
          url: game.main_image.url || `/storage/${game.main_image.path}`,
          name: 'main.jpg',
          isExisting: true
        }
      : null;

    setGameForm({
      id: game.id,
      name: game.name,
      platforms: game.platforms || [],
      genres: game.genres || [],
      trailer_link: game.trailer_link || '',
      about_game: game.about_game || '',
      coverFile: existingMain,
      screenshotFiles: existingScreens,
      links: game.links || [],
    });
    setEditingGameId(id);
    setMode('form');
  };

  const viewGame = (id) => {
    const game = games.find(g => g.id === id);
    if (!game) return;
    setViewingGame(game);
    setMode('view');
  };

  const deleteGameHandler = async (id) => {
    if (!confirm('Удалить игру? Это действие нельзя отменить.')) return;
    try {
      await deleteGame(id);
      const updated = await getGames();
      setGames(updated);
      if (viewingGame && viewingGame.id === id) {
        setViewingGame(null);
        setMode('list');
      }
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
      links: [],
    });
    setEditingGameId(null);
  };

  const removeCover = () => setGameForm(prev => ({ ...prev, coverFile: null }));

  const removeScreenshot = (index) => {
    setGameForm(prev => {
      const newScreens = [...prev.screenshotFiles];
      newScreens.splice(index, 1);
      return { ...prev, screenshotFiles: newScreens };
    });
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setGameForm(prev => ({
        ...prev,
        coverFile: { file, url, name: file.name, isExisting: false }
      }));
    }
  };

  const handleScreenshotsChange = (e) => {
    const files = Array.from(e.target.files);
    
    const newItems = files.map(file => ({
      file,
      url: URL.createObjectURL(file),
      name: file.name,
      isExisting: false
    }));

    setGameForm(prev => {
      const combined = [...prev.screenshotFiles, ...newItems];
      const limited = combined.slice(0, 6); 

      if (combined.length > 6) {
        console.warn(`Выбрано ${combined.length} скриншотов. Сохранено только первые 6.`);
      }

      return { ...prev, screenshotFiles: limited };
    });
    e.target.value = '';
  };

  const renderGameList = () => (
    <div className="admin-list">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3>Список игр ({games.length})</h3>
        <button 
          className="btn btn-primary"
          onClick={() => {
            resetGameForm();
            setMode('form');
          }}
          style={{ padding: '10px 20px' }}
        >
          + Добавить игру
        </button>
      </div>
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Название</th>
            <th>Платформы</th>
            <th>Жанры</th>
            <th>Просмотреть</th>
            <th>Редактировать</th>
            <th>Удалить</th>
          </tr>
        </thead>
        <tbody>
          {games.map(game => (
            <tr key={game.id}>
              <td>{game.id}</td>
              <td>{game.name}</td>
              <td>{game.platforms?.join(', ') || '-'}</td>
              <td>{game.genres?.join(', ' || '-')}</td>
              <td className='td-settings'>
                <button className="btn-icon" onClick={() => viewGame(game.id)} title="Просмотреть">👁️</button>
              </td>
              <td className='td-settings'>
                <button className="btn-icon" onClick={() => editGame(game.id)} title="Редактировать">✏️</button>
              </td>
              <td className='td-settings'>
                <button className="btn-icon" onClick={() => deleteGameHandler(game.id)} title="Удалить">🗑</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderGameView = () => {
    if (!viewingGame) return null;

    return (
      <div className="admin-form-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>Просмотр игры: {viewingGame.name}</h3>
          <button 
            className="btn-icon" 
            onClick={() => setMode('list')}
            style={{ width: '32px', height: '32px', fontSize: '1.2rem' }}
          >
            ×
          </button>
        </div>
        
        <div style={{ marginBottom: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ marginBottom: '8px', color: '#d0d0e0', fontWeight: '600' }}>Основная информация</h4>
            <div style={{ display: 'flex', marginBottom: '8px' }}>
              <span style={{ width: '120px', fontWeight: '600', color: '#b0b0c0' }}>Трейлер:</span>
              <span>{viewingGame.trailer_link || '—'}</span>
            </div>
            <div style={{ display: 'flex' }}>
              <span style={{ width: '120px', fontWeight: '600', color: '#b0b0c0' }}>Платформы:</span>
              <span>{(viewingGame.platforms || []).join(', ')}</span>
            </div>
            <div style={{ display: 'flex', marginTop: '4px' }}>
              <span style={{ width: '120px', fontWeight: '600', color: '#b0b0c0' }}>Жанры:</span>
              <span>{(viewingGame.genres || []).join(', ')}</span>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ marginBottom: '8px', color: '#d0d0e0', fontWeight: '600' }}>Обложка</h4>
            {viewingGame.main_image ? (
              <div style={{ display: 'flex', alignItems: 'left', gap: '12px', flexDirection: 'column' }}>
                <img 
                  src={viewingGame.main_image.url} 
                  alt="Обложка игры" 
                  style={{ maxWidth: '200px', maxHeight: '120px', borderRadius: '4px', objectFit: 'cover'}} 
                />
                <span>{viewingGame.main_image.url.split('/').pop()}</span>
              </div>
            ) : (
              <p style={{ color: '#888', fontStyle: 'italic' }}>Нет обложки</p>
            )}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ marginBottom: '8px', color: '#d0d0e0', fontWeight: '600' }}>Скриншоты</h4>
            {viewingGame.screenshots && viewingGame.screenshots.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px' }}>
                {viewingGame.screenshots.map((screenshot, index) => (
                  <div key={index} style={{ textAlign: 'center' }}>
                    <img 
                      src={screenshot.url} 
                      alt={`Скриншот ${index + 1}`} 
                      style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '4px' }} 
                    />
                    <span style={{ display: 'block', fontSize: '0.75rem', color: '#999', marginTop: '4px' }}>
                      {screenshot.url.slice(36,41)+'...'+screenshot.url.split('.')[1] }
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#888', fontStyle: 'italic' }}>Нет скриншотов</p>
            )}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ marginBottom: '8px', color: '#d0d0e0', fontWeight: '600' }}>Ссылки на магазины</h4>
            {viewingGame.links && viewingGame.links.length > 0 ? (
              <ul style={{ paddingLeft: '20px', margin: '0' }}>
                {viewingGame.links.map((link, index) => (
                  <li key={index} style={{ marginBottom: '4px' }}>
                    <a 
                      href={link.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{ color: '#00a2ff', textDecoration: 'none' }}
                    >
                      {link.label || link.url}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#888', fontStyle: 'italic' }}>Нет ссылок на магазины</p>
            )}
          </div>

          <div>
            <h4 style={{ marginBottom: '8px', color: '#d0d0e0', fontWeight: '600' }}>Описание игры</h4>
            <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{viewingGame.about_game || '—'}</p>
          </div>
        </div>

        <div className="form-actions">
          <button className="btn btn-secondary" onClick={() => setMode('list')} style={{ padding: '10px 20px' }}>Назад к списку</button>
          <button className="btn btn-primary" onClick={() => editGame(viewingGame.id)} style={{ padding: '10px 20px' }}>Редактировать</button>
        </div>
      </div>
    );
  };

  const renderGameForm = () => (
    <div className="admin-form-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3>{editingGameId ? 'Редактировать игру' : 'Новая игра'}</h3>
          <button 
            className="btn-icon" 
            onClick={() => setMode('list')}
            style={{ width: '32px', height: '32px', fontSize: '1.2rem' }}
          >
            ×
          </button>
      </div>

      <div style={{ marginBottom: '24px' }}>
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
          <label>Обложка</label>
          <div className="file-upload-admin">
            <label htmlFor="cover-upload" className="file-label">
              <input
                type="file"
                id="cover-upload"
                accept="image/*"
                onChange={handleCoverChange}
              />
              {gameForm.coverFile
                ? gameForm.coverFile.name
                : 'Выберите файл (до 5 МБ)'}
            </label>
            {gameForm.coverFile && (
              <div className="file-preview with-remove">
                <img src={gameForm.coverFile.url} alt="Обложка" />
                <button type="button" className="remove-btn" onClick={removeCover}>×</button>
              </div>
            )}
          </div>
        </div>

        <div className="form-group">
          <label>Скриншоты * (до 6 шт., до 5 МБ каждый)</label>
          <div className="file-upload-admin multi">
            <label htmlFor="screens-upload" className="file-label">
              <input
                type="file"
                id="screens-upload"
                accept="image/*"
                multiple
                onChange={handleScreenshotsChange}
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
                    <img src={item.url} alt={`Скрин ${i + 1}`} />
                    {console.log(item.name.split('.')[1])}
                    <span>{item.name.slice(0,5)+'...'+item.name.split('.')[1]}</span>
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
        </div>

        <div className="form-group">
          <label>Платформы * (≥1)</label>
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
          <label>Код трейлера на платформе YouTube * </label>
          <input
            type="url"
            name="trailer_link"
            placeholder="https://www.youtube.com/watch?v={код_трейлера}"
            value={gameForm.trailer_link}
            onChange={handleGameChange}
          />
        </div>

        <div className="form-group">
          <label>Ссылки на магазины * (≥1)</label>
          <div className="links-container">
            {gameForm.links.map((link, index) => (
              <div key={index} className="link-item">
                <div className="form-row">
                  <input
                    type="url"
                    placeholder="URL магазина (https://store.steampowered.com/...)"
                    value={link.url}
                    onChange={(e) => handleLinkChange(index, 'url', e.target.value)}
                    className="link-url"
                  />
                  <input
                    type="text"
                    placeholder="Название (Steam, App Store и т.д.)"
                    value={link.label}
                    onChange={(e) => handleLinkChange(index, 'label', e.target.value)}
                    className="link-label"
                  />
                  <button 
                    type="button" 
                    className="remove-link-btn"
                    onClick={() => removeLink(index)}
                  >×</button>
                </div>
              </div>
            ))}
            <button 
              type="button" 
              className="btn-add-link"
              onClick={addLink}
            >
              + Добавить ссылку
            </button>
          </div>
          <small className="form-hint">Добавьте ссылки на страницы игры в магазинах</small>
        </div>

        <div className="form-group">
          <label>Описание игры * (≤200)</label>
          <textarea
            name="about_game"
            value={gameForm.about_game}
            onChange={handleGameChange}
            rows="4"
            required
          />
        </div>
      </div>

      <div className="form-actions">
        <button className="btn btn-secondary" onClick={() => { resetGameForm(); setMode('list'); }}>Отмена</button>
        <button className="btn btn-primary" onClick={saveGame}>
          {editingGameId ? 'Сохранить' : 'Добавить'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-section">
      <div className="admin-header">
        <h1>Управление играми</h1>
      </div>

      {mode === 'list' && (
        loading ? (
          <div className="admin-list">
            <h3>Загрузка данных…</h3>
          </div>
        ) : renderGameList()
      )}
      {mode === 'view' && renderGameView()}
      {mode === 'form' && renderGameForm()}
    </div>
  );
};

export default AdminGames;