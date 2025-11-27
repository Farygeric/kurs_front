import React, { useState, useEffect } from 'react';
import {
  getVacancies, createVacancy, updateVacancy, deleteVacancy
} from '../../api/vacancies';
import {
  getDepartments, createDepartment, updateDepartment, deleteDepartment
} from '../../api/departments';

const AdminVacancies = () => {
  const [vacancies, setVacancies] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [newDepartment, setNewDepartment] = useState('');
  const [viewingVacancy, setViewingVacancy] = useState(null);
  const [mode, setMode] = useState('list');
  const [loading, setLoading] = useState(true);
  const [isDepartmentDropdownOpen, setIsDepartmentDropdownOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);

  const [vacancyForm, setVacancyForm] = useState({
    id: null,
    name: '',
    department: '',
    responsibilities: [''],
    requirements: [''],
    conditions: [''],
    status: 'active'
  });
  const [editingVacancyId, setEditingVacancyId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [v, d] = await Promise.all([getVacancies(), getDepartments()]);
        if (isMounted) {
          setVacancies(v);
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

  const handleVacancyChange = (e) => {
    const { name, value } = e.target;
    setVacancyForm(prev => ({ ...prev, [name]: value }));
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
      const responsibilities = vacancyForm.responsibilities
        .filter(item => item && item.trim() !== '')
        .map((item, index) => {
          if (typeof item === 'object' && item !== null) {
            return {
              text: item.text.trim(),
              sort_order: index
            };
          }
          return {
            text: item.trim(),
            sort_order: index
          };
        });

      const requirements = vacancyForm.requirements
        .filter(item => item && item.trim() !== '')
        .map((item, index) => {
          if (typeof item === 'object' && item !== null) {
            return {
              text: item.text.trim(),
              sort_order: index
            };
          }
          return {
            text: item.trim(),
            sort_order: index
          };
        });

      const conditions = vacancyForm.conditions
        .filter(item => item && item.trim() !== '')
        .map((item, index) => {
          if (typeof item === 'object' && item !== null) {
            return {
              text: item.text.trim(),
              sort_order: index
            };
          }
          return {
            text: item.trim(),
            sort_order: index
          };
        });

      const data = {
        name: vacancyForm.name,
        department_id: Number(vacancyForm.department),
        responsibilities,
        requirements,
        conditions,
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
      setMode('list');
      alert(editingVacancyId ? 'Вакансия обновлена' : 'Вакансия добавлена');
    } catch (err) {
      console.error(err);
      alert('Ошибка сохранения вакансии: ' + (err.message || 'неизвестная'));
    }
  };

  const addItemToList = (field) => {
    setVacancyForm(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeItemFromList = (field, index) => {
    if (index === 0 && vacancyForm[field].length === 1) return; 
    
    setVacancyForm(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handleListItemChange = (field, index, value) => {
    setVacancyForm(prev => {
      const newList = [...prev[field]];
      if (typeof newList[index] === 'object' && newList[index] !== null) {
        newList[index] = { ...newList[index], text: value };
      } else {
        newList[index] = value;
      }
      return {
        ...prev,
        [field]: newList
      };
    });
  };

  const editVacancy = (id) => {
    const v = vacancies.find(v => v.id === id);
    if (!v) return;

    const transformItems = (items) => {
      const result = (items || []).map(item => item.text || item);
      return result.length > 0 ? result : [''];
    };

    setVacancyForm({
      id: v.id,
      name: v.name,
      department: v.department_id || v.department?.id,
      responsibilities: transformItems(v.responsibilities),
      requirements: transformItems(v.requirements),
      conditions: transformItems(v.conditions),
      status: v.status || 'active'
    });
    setEditingVacancyId(id);
    setMode('form');
  };

  const viewVacancy = (id) => {
    const v = vacancies.find(v => v.id === id);
    if (!v) return;
    setViewingVacancy(v);
    setMode('view');
  };

  const deleteVacancyHandler = async (id) => {
    if (!confirm('Удалить вакансию?')) return;
    try {
      await deleteVacancy(id);
      const updated = await getVacancies();
      setVacancies(updated);
      if (viewingVacancy && viewingVacancy.id === id) {
        setViewingVacancy(null);
        setMode('list');
      }
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('Ошибка удаления вакансии');
    }
  };

  const resetVacancyForm = () => {
    setVacancyForm({
      id: null,
      name: '',
      department: '',
      responsibilities: [''],
      requirements: [''],
      conditions: [''],
      status: 'active'
    });
    setEditingVacancyId(null);
  };

  const editDepartment = (id, currentName) => {
  setEditingDepartment({ id, name: currentName });
};

const saveDepartmentEdit = async () => {
  if (!editingDepartment?.name?.trim()) {
    alert('Название отдела обязательно');
    return;
  }
  try {
    await updateDepartment(editingDepartment.id, { name: editingDepartment.name.trim() });
    const updatedDepts = await getDepartments();
    setDepartments(updatedDepts);
    if (vacancyForm.department == editingDepartment.id) {
      setVacancyForm(prev => ({ ...prev, department: editingDepartment.id }));
    }
    setEditingDepartment(null);
    alert('Отдел обновлён');
  } catch (err) {
    alert('Ошибка: ' + (err.message || 'не удалось обновить отдел'));
  }
};

const deleteDepartmentHandler = async (id, name) => {
  const usedCount = vacancies.filter(v => v.department_id === id).length;
  if (usedCount > 0) {
    alert(`Нельзя удалить отдел «${name}» — он используется в ${usedCount} вакансиях.`);
    return;
  }

  if (!confirm(`Удалить отдел «${name}»? Это действие нельзя отменить.`)) return;

  try {
    await deleteDepartment(id);
    setDepartments(prev => prev.filter(d => d.id !== id));
    if (vacancyForm.department == id) {
      setVacancyForm(prev => ({ ...prev, department: '' }));
    }
    setEditingDepartment(null);
    alert(`Отдел «${name}» удалён`);
  } catch (err) {
    alert('Ошибка: ' + (err.message || 'не удалось удалить отдел'));
  }
};

  const addDepartment = async () => {
    if (!newDepartment.trim() || newDepartment.length > 20) {
      alert('Название отдела должно быть от 1 до 20 символов');
      return;
    }
    
    const exists = departments.some(d => d.name.toLowerCase() === newDepartment.trim().toLowerCase());
    if (exists) {
      alert('Такой отдел уже существует');
      return;
    }

    try {
      const newDep = await createDepartment({ name: newDepartment.trim() });
      setDepartments(prev => [...prev, newDep]);
      setNewDepartment('');
      alert('Отдел успешно добавлен');
    } catch (err) {
      console.error('Ошибка создания отдела:', err);
      alert('Ошибка создания отдела: ' + (err.message || 'неизвестная'));
    }
  };

  const getDepartmentName = (id) => {
    const dep = departments.find(d => d.id === id);
    return dep ? dep.name : '—';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#00ff88';
      case 'closed': return '#ff4d4f';
      default: return '#ffcc00';
    }
  };

  const renderVacancyList = () => (
    <div className="admin-list">
      <div className="admin-header" style={{ justifyContent: 'space-between', borderBottom: 'none', paddingBottom: 0, marginBottom: '24px' }}>
        <h3 style={{ margin: 0, color: '#00a2ff' }}>Вакансии ({vacancies.length})</h3>
        <button 
          className="btn btn-primary"
          style={{padding: "10px 20px"}}
          onClick={() => {
            resetVacancyForm();
            setMode('form');
          }}
        >
          + Добавить вакансию
        </button>
      </div>
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: '80px' }}>ID</th>
              <th>Вакансия</th>
              <th style={{ width: '180px' }}>Отдел</th>
              <th style={{ width: '120px' }}>Статус</th>
              <th>Просмотреть</th>
              <th>Редактировать</th>
              <th>Удалить</th>

            </tr>
          </thead>
          <tbody>
            {vacancies.map(v => (
              <tr key={v.id}>
                <td style={{ color: '#888', fontWeight: 500 }}>{v.id}</td>
                <td>
                  <div style={{ fontWeight: 600, color: '#fff' }}>{v.name}</div>
                </td>
                <td>
                  <span className="status-badge" style={{ 
                    backgroundColor: 'rgba(0, 162, 255, 0.15)',
                    color: '#00a2ff',
                    padding: '4px 10px',
                    borderRadius: '20px',
                    fontSize: '0.85rem'
                  }}>
                    {getDepartmentName(v.department_id || v.department?.id)}
                  </span>
                </td>
                <td>
                  <span className="status-badge" style={{ 
                    backgroundColor: `${getStatusColor(v.status)}20`,
                    color: getStatusColor(v.status),
                    padding: '4px 10px',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    width: 'fit-content'
                  }}>
                    {v.status || 'active'}
                  </span>
                </td>
                <td className='td-settings'>
                  <button className="btn-icon" onClick={() => viewVacancy(v.id)} title="Просмотреть">👁️</button>
                </td>
                <td className='td-settings'>
                  <button className="btn-icon" onClick={() => editVacancy(v.id)} title="Редактировать">✏️</button>
                </td>
                <td className='td-settings'>
                  <button className="btn-icon" onClick={() => deleteDepartmentHandler(v.id)} title="Удалить">🗑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {vacancies.length === 0 && !loading && (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px 0',
            color: '#888',
            fontStyle: 'italic'
          }}>
            Нет вакансий
          </div>
        )}
      </div>
    </div>
  );

  const renderVacancyView = () => {
    if (!viewingVacancy) return null;

    return (
      <div className="admin-form-card">
        <div className="modal-header">
          <h3 style={{ color: '#00a2ff', margin: 0 }}>{viewingVacancy.name}</h3>
        </div>
        
        <div className="vacancy-details">
          <div className="detail-section">
            <div className="detail-row">
              <span className="detail-label">Отдел: </span>
              <span className="detail-value">{getDepartmentName(viewingVacancy.department_id)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Статус: </span>
              <span 
                className="detail-value" 
                style={{ color: getStatusColor(viewingVacancy.status) }}
              >
                {viewingVacancy.status}
              </span>
            </div>
          </div>

          <div className="detail-section">
            <h4 className="section-title">Обязанности</h4>
            {viewingVacancy.responsibilities?.length > 0 ? (
              <ul className="detail-list">
                {viewingVacancy.responsibilities.map((item, index) => (
                  <li key={index}>• {item.text || item}</li>
                ))}
              </ul>
            ) : (
              <p className="detail-empty">Нет обязанностей</p>
            )}
          </div>

          <div className="detail-section">
            <h4 className="section-title">Требования</h4>
            {viewingVacancy.requirements?.length > 0 ? (
              <ul className="detail-list">
                {viewingVacancy.requirements.map((item, index) => (
                  <li key={index}>• {item.text || item}</li>
                ))}
              </ul>
            ) : (
              <p className="detail-empty">Нет требований</p>
            )}
          </div>

          <div className="detail-section">
            <h4 className="section-title">Условия</h4>
            {viewingVacancy.conditions?.length > 0 ? (
              <ul className="detail-list">
                {viewingVacancy.conditions.map((item, index) => (
                  <li key={index}>• {item.text || item}</li>
                ))}
              </ul>
            ) : (
              <p className="detail-empty">Нет условий</p>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button className="btn btn-secondary" onClick={() => setMode('list')}>Назад</button>
          <button className="btn btn-primary" onClick={() => editVacancy(viewingVacancy.id)}>
            Редактировать
          </button>
        </div>
      </div>
    );
  };

  const renderVacancyForm = () => (
    <div className="admin-form-card">
      <div className="modal-header">
        <h3 style={{ color: '#00a2ff', margin: 0 }}>
          {editingVacancyId ? 'Редактировать вакансию' : 'Новая вакансия'}
        </h3>
      </div>
      
      <div className="form-grid">
        <div className="form-group">
          <label>Название вакансии * (≤255)</label>
          <input
            type="text"
            name="name"
            value={vacancyForm.name}
            onChange={handleVacancyChange}
            maxLength="255"
            placeholder="Введите название вакансии"
            required
          />
        </div>

        <div className="form-group">
          <label>Отдел *</label>
          <div className="department-group" style={{ position: 'relative' }}>
            <div
              onClick={() => setIsDepartmentDropdownOpen(prev => !prev)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 16px',
                border: '1px solid #444',
                borderRadius: '6px',
                backgroundColor: '#1e1e1e',
                cursor: 'pointer',
                minHeight: '44px'
              }}
            >
              {vacancyForm.department
                ? departments.find(d => d.id == vacancyForm.department)?.name || '—'
                : <span style={{ color: '#888' }}>Выберите или создайте отдел</span>}
              <span>▼</span>
            </div>

            {isDepartmentDropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  background: '#252525',
                  border: '1px solid #444',
                  borderRadius: '6px',
                  maxHeight: '240px',
                  overflowY: 'auto',
                  zIndex: 10,
                  marginTop: '4px',
                  fontSize: '0.95rem'
                }}
                onClick={e => e.stopPropagation()}
              >
                {departments.map(dep => {
                  const isSelected = vacancyForm.department == dep.id;
                  const usedCount = vacancies.filter(v => v.department_id === dep.id).length;
                  return (
                    <div
                      key={dep.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 12px',
                        borderBottom: '1px solid #333',
                        backgroundColor: isSelected ? '#00a2ff20' : 'transparent',
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        setVacancyForm(prev => ({ ...prev, department: dep.id }));
                        setIsDepartmentDropdownOpen(false);
                        setEditingDepartment(null);
                      }}
                    >
                      <span>{dep.name}</span>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {usedCount > 0 && (
                          <span style={{ color: '#888', fontSize: '0.85rem' }}>({usedCount})</span>
                        )}
                        <button
                          className="btn-icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            editDepartment(dep.id, dep.name);
                          }}
                          title="Редактировать"
                          style={{ color: '#00ccff', background: 'none', border: 'none', fontSize: '16px' }}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteDepartmentHandler(dep.id, dep.name);
                          }}
                          title={usedCount > 0 ? "Используется в вакансиях — удаление запрещено" : "Удалить"}
                          style={{
                            color: usedCount > 0 ? '#666' : '#ff4d4f',
                            cursor: usedCount > 0 ? 'not-allowed' : 'pointer',
                            background: 'none',
                            border: 'none',
                            fontSize: '16px',
                            opacity: usedCount > 0 ? 0.5 : 1
                          }}
                          disabled={usedCount > 0}
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  );
                })}

                {editingDepartment && (
                  <div style={{
                    padding: '10px 12px',
                    borderTop: '2px solid #00a2ff',
                    background: '#1a1a1a'
                  }}>
                    <input
                      type="text"
                      value={editingDepartment.name}
                      onChange={e => setEditingDepartment(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Новое название"
                      maxLength="20"
                      style={{
                        width: '100%',
                        padding: '6px 10px',
                        background: '#2a2a2a',
                        border: '1px solid #00a2ff',
                        color: '#fff',
                        marginBottom: '6px'
                      }}
                      autoFocus
                    />
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        className="btn btn-secondary"
                        onClick={() => setEditingDepartment(null)}
                        style={{ flex: 1, fontSize: '0.9rem' }}
                      >
                        Отмена
                      </button>
                      <button
                        className="btn btn-primary"
                        onClick={saveDepartmentEdit}
                        style={{ flex: 1, fontSize: '0.9rem' }}
                      >
                        Сохранить
                      </button>
                    </div>
                  </div>
                )}

                <div style={{
                  padding: '12px',
                  borderTop: '1px solid #333',
                  display: 'flex',
                  gap: '6px'
                }}>
                  <input
                    type="text"
                    value={newDepartment}
                    onChange={e => setNewDepartment(e.target.value)}
                    placeholder="Новый отдел"
                    maxLength="20"
                    style={{ flex: 1, padding: '6px 10px', background: '#1a1a1a', border: '1px solid #444', color: '#fff' }}
                    onKeyDown={e => e.key === 'Enter' && addDepartment()}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={addDepartment}
                    style={{ padding: '6px 12px', fontSize: '0.9rem' }}
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {isDepartmentDropdownOpen && (
              <div
                style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 5 }}
                onClick={() => {
                  setIsDepartmentDropdownOpen(false);
                  setEditingDepartment(null);
                }}
              />
            )}
          </div>
        </div>

        <div className="form-group">
          <label>Обязанности *</label>
          {vacancyForm.responsibilities.map((item, index) => (
            <div key={`resp-${index}`} className="list-item-row">
              <input
                type="text"
                value={item}
                onChange={(e) => handleListItemChange('responsibilities', index, e.target.value)}
                placeholder={`Обязанность ${index + 1}`}
                required
              />
              <button 
                type="button" 
                className="btn-icon remove-item"
                onClick={() => removeItemFromList('responsibilities', index)}
                disabled={vacancyForm.responsibilities.length === 1}
                title="Удалить"
              >-</button>
            </div>
          ))}
          <button 
            type="button" 
            className="btn-add-item"
            onClick={() => addItemToList('responsibilities')}
          >
            + Добавить обязанность
          </button>
        </div>

        <div className="form-group">
          <label>Требования *</label>
          {vacancyForm.requirements.map((item, index) => (
            <div key={`req-${index}`} className="list-item-row">
              <input
                type="text"
                value={item}
                onChange={(e) => handleListItemChange('requirements', index, e.target.value)}
                placeholder={`Требование ${index + 1}`}
                required
              />
              <button 
                type="button" 
                className="btn-icon remove-item"
                onClick={() => removeItemFromList('requirements', index)}
                disabled={vacancyForm.requirements.length === 1}
                title="Удалить"
              >-</button>
            </div>
          ))}
          <button 
            type="button" 
            className="btn-add-item"
            onClick={() => addItemToList('requirements')}
          >
            + Добавить требование
          </button>
        </div>

        <div className="form-group">
          <label>Условия</label>
          {vacancyForm.conditions.map((item, index) => (
            <div key={`cond-${index}`} className="list-item-row">
              <input
                type="text"
                value={item}
                onChange={(e) => handleListItemChange('conditions', index, e.target.value)}
                placeholder={`Условие ${index + 1}`}
              />
              <button 
                type="button" 
                className="btn-icon remove-item"
                onClick={() => removeItemFromList('conditions', index)}
                disabled={vacancyForm.conditions.length === 1}
                title="Удалить"
              >-</button>
            </div>
          ))}
          <button 
            type="button" 
            className="btn-add-item"
            onClick={() => addItemToList('conditions')}
          >
            + Добавить условие
          </button>
        </div>
      </div>

      <div className="form-actions">
        <button className="btn btn-secondary" onClick={() => { resetVacancyForm(); setMode('list'); }}>
          Отмена
        </button>
        <button className="btn btn-primary" onClick={saveVacancy}>
          {editingVacancyId ? 'Сохранить изменения' : 'Создать вакансию'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-section">
      <div className="admin-header">
        <h1>Управление вакансиями</h1>
      </div>

      {loading ? (
        <div className="loading-spinner" style={{ textAlign: 'center', padding: '40px' }}>
          Загрузка вакансий...
        </div>
      ) : (
        <>
          {mode === 'list' && renderVacancyList()}
          {mode === 'view' && renderVacancyView()}
          {mode === 'form' && renderVacancyForm()}
        </>
      )}
    </div>
  );
};

export default AdminVacancies;