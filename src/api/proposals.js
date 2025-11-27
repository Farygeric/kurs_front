import { API_BASE } from './config.js';
import { apiFetch, getCachedData, setCachedData, clearCache } from './client.js';

export const getProposals = async () => {
  const cached = getCachedData('proposals');
  if (cached) return cached;
  const fresh = await apiFetch('/proposals');
  setCachedData('proposals', fresh);
  return fresh;
};

export const createProposal = async (formData) => {
  const token = localStorage.getItem('mygames_admin_token');
  const res = await fetch(`${API_BASE}/proposals`, {
    method: 'POST',
    body: formData,
    headers: {
      'X-Requested-With': 'XMLHttpRequest',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: 'Server error' }));
    throw new Error(errorData.message || `HTTP ${res.status}`);
  }

  return res.json();
};

export const updateProposalStatus = async (id, status) => {
  const token = localStorage.getItem('mygames_admin_token');
  if (!token) throw new Error('Unauthorized');

  const res = await fetch(`${API_BASE}/proposals/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({ status }),
  });

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('mygames_admin_token');
      localStorage.removeItem('mygames_admin_user');
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
    }
    const err = await res.json().catch(() => ({ message: 'Ошибка сервера' }));
    throw new Error(err.message || `Ошибка: ${res.status}`);
  }

  return res.json();
};

export const deleteProposal = async (id) => {
  await apiFetch(`/proposals/${id}`, { method: 'DELETE' });
  clearCache('proposals');
  return true;
};

export const downloadProposalFile = async (proposalId) => {
  const token = localStorage.getItem('mygames_admin_token');
  const res = await fetch(`${API_BASE}/proposals/${proposalId}/download`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Download failed' }));
    throw new Error(err.message);
  }

  const blob = await res.blob();
  const cd = res.headers.get('Content-Disposition');
  const fileName = cd
    ? cd.split('filename=')[1]?.replace(/"/g, '') || `proposal_${proposalId}`
    : `proposal_${proposalId}`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
};