import React, { useState, useEffect } from 'react';
import {
  getApplications,
  deleteApplication,
  downloadResume
} from '../../api/applications';

const AdminApplications = () => {
  const [applications, setApplications] = useState([]);
  const [filterVacancyId, setFilterVacancyId] = useState(''); 
  const [downloading, setDownloading] = useState(false);

  const handleDownloadResume = async (filePath) => {
    if (!filePath) {
      alert('Резюме не найдено');
      return;
    }
    
    setDownloading(true);
    
    try {
      await downloadResume(filePath);
    } catch (error) {
      console.error('Ошибка скачивания:', error);
      alert(`Ошибка скачивания: ${error.message || 'Неизвестная ошибка'}`);
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const apps = await getApplications();
      setApplications(apps);
    };
    fetchData();
  }, []);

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

  const filteredApplications = applications.filter(app => {
    if (!filterVacancyId.trim()) return true; 
    
    return app.vacancy_id.toString().includes(filterVacancyId.trim());
  });

  return (
    <div className="admin-section">
      <div className="admin-header">
        <h1>Отклики на вакансии</h1>
      </div>
      
      <div className="filter-section">
        <div style={{ flex: 1 }}>
          <label htmlFor="vacancyFilter" style={{ 
            display: 'block', 
            marginBottom: '5px', 
            fontWeight: '500',
            color: '#d0d0e0'
          }}>
            Фильтр по ID вакансии
          </label>
          <div style={{ display: 'flex', padding:"0"}}>
            <input
              id="vacancyFilter"
              type="text"
              value={filterVacancyId}
              onChange={(e) => setFilterVacancyId(e.target.value)}
              placeholder="Введите ID вакансии..."
              style={{
                padding: '8px 12px',
                border: '1px solid #7e8e9dff',
                borderRadius: '4px',
                fontSize: '14px',
                flex: 1,
                minWidth: '200px',
              }}
            />
          </div>
        </div>
        
        <div style={{ 
          minWidth: '200px',
          textAlign: 'right',
          padding: '18px 0',
          alignSelf: 'center' 
        }}>
          <span style={{ 
            background: filteredApplications.length ? '#e3f2fd' : '#f5e8e8ff',
            color: filteredApplications.length ? '#1976d2' : '#7d2e2eff',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: '500'
          }}>
            {filteredApplications.length} из {applications.length} откликов
          </span>
        </div>
      </div>

      <div className="admin-list">
        <div className="list-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Список откликов ({filteredApplications.length})</h3>
        </div>
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Имя</th>
              <th>Email</th>
              <th>Вакансия ID</th>
              <th>Телефон</th>
              <th>Резюме</th>
              <th>Удалить</th>
            </tr>
          </thead>
          <tbody>
            {filteredApplications.map(a => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.name}</td>
                <td>{a.email}</td>
                <td>
                  <span style={{ 
                    padding: '3px 8px', 
                    backgroundColor: '#e3f2fd', 
                    borderRadius: '4px',
                    fontWeight: '500',
                    color: '#1976d2'
                  }}>
                    {a.vacancy_id}
                  </span>
                </td>
                <td>{a.phone || '-'}</td>
                <td>
                  <button 
                    onClick={() => handleDownloadResume(a.resume)}
                    className="btn btn-sm btn-primary btn-download"
                    disabled={downloading}
                  >
                    {downloading ? 'Скачивание...' : 'Скачать резюме'}
                  </button>
                </td>
                <td>
                  <button className="btn-icon" onClick={() => deleteApplicationHandler(a.id)}>🗑</button>
                </td>
              </tr>
            ))}
            
            {filteredApplications.length === 0 && (
              <tr>
                <td colSpan="7" style={{ 
                  textAlign: 'center', 
                  padding: '20px', 
                  color: '#6c757d',
                  fontStyle: 'italic'
                }}>
                  {applications.length > 0 
                    ? 'Не найдено откликов для указанного ID вакансии' 
                    : 'Нет откликов'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminApplications;