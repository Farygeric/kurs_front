import React, { useState, useEffect } from 'react';
import {
  getProposals,
  updateProposalStatus,
  deleteProposal,
  downloadProposalFile
} from '../../api/proposals';
import { clearCache } from '../../api/client';

const AdminProposals = () => {
  const [proposals, setProposals] = useState([]);
  const [downloadingProposalId, setDownloadingProposalId] = useState(null);
  const [modal, setModal] = useState({
    isOpen: false,
    title: '',
    content: '',
    subtitle: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      const props = await getProposals();
      setProposals(props);
    };
    fetchData();
  }, []);

  const updatePropStatus = async (id, newStatus) => {
    setProposals(prev =>
      prev.map(p => p.id === id ? { ...p, status: newStatus } : p)
    );

    try {
      await updateProposalStatus(id, newStatus);
      clearCache('proposals');             
      const updated = await getProposals();
      setProposals(updated);
    } catch (err) {
      console.error('Ошибка обновления статуса:', err);
      alert('Ошибка обновления статуса: ' + (err.message || 'неизвестная ошибка'));
      
      const fresh = await getProposals();
      setProposals(fresh);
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

  const handleDownloadFile = async (proposalId,) => {
    setDownloadingProposalId(proposalId);
    
    try {
      await downloadProposalFile(proposalId);
    } catch (error) {
      console.error('Ошибка скачивания:', error);
      alert(`Ошибка скачивания файла: ${error.message || 'Неизвестная ошибка'}`);
    } finally {
      setDownloadingProposalId(null);
    }
  };

  const openModal = (subject, email, name) => {
    setModal({
      isOpen: true,
      title: 'Тема предложения',
      content: subject,
      subtitle: `От: ${name} <${email}>`
    });
  };

  const closeModal = () => {
    setModal({ isOpen: false, title: '', content: '', subtitle: '' });
  };

  return (
    <div className="admin-section">
      <div className="admin-header">
        <h1>Деловые предложения</h1>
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
              <th>Удалить</th>
            </tr>
          </thead>
          <tbody>
            {proposals.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.email}</td>
                <td 
                  style={{ 
                    cursor: 'pointer',
                    color: '#1a73e8',
                    textDecoration: 'underline',
                    maxWidth: '200px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                  onClick={() => openModal(p.subject, p.email, p.name)}
                  title="Нажмите, чтобы увидеть полную тему"
                >
                  {p.subject.length > 20 ? p.subject.substring(0, 20) + '…' : p.subject}
                </td>
                <td>
                  <button className="btn btn-sm btn-primary btn-download" onClick={()=>handleDownloadFile(p.id)}>
                    {downloadingProposalId ? 'Скачивание...' : 'Скачать файл'}
                  </button>
                </td>
                <td>{p.privacy_agreement ? '✔' : '✘'}</td>
                <td>
                  <select
                    value={p.status || 'новый'}
                    onChange={e => updatePropStatus(p.id, e.target.value)}
                    className={"status"}
                  >
                    <option value="новый">новый</option>
                    <option value="в работе">в работе</option>
                    <option value="отклонено">отклонено</option>
                    <option value="принято">принято</option>
                  </select>
                </td>
                <td>
                  <button className="btn-icon" onClick={() => deleteProposalHandler(p.id)}>🗑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {proposals.length === 0 && (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px 0',
            color: '#888',
            fontStyle: 'italic'
          }}>
            Нет деловых предложений
          </div>
        )}
      </div>

      {modal.isOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
          }}
          onClick={closeModal}
        >
          <div 
            className='model-vacancy-content'
            onClick={e => e.stopPropagation()} 
          >
            <button 
              onClick={closeModal}
              className='modal-vacancy-close'
            >
              &times;
            </button>

            <h2 className='modal-title' style={{color: '#d0d0e0'}}>{modal.title}</h2>
            <div style={{ color: '#d0d0e0', marginTop: '16px', fontSize: '0.9rem', paddingLeft: '2rem' }}>
              {modal.subtitle}
            </div>
            <div 
              style={{
                padding: '16px',
                paddingLeft: '2rem',
                borderRadius: '6px',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                lineHeight: 1.5,
                color: '#d0d0e0'
              }}
            >
              {modal.content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProposals;