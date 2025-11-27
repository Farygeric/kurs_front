import { API_BASE } from './config.js';
import { apiFetch, clearCache } from './client.js';

export const getApplications = async () => {
  const { getCachedData, setCachedData } = await import('./client.js');
  const cached = getCachedData('applications');
  if (cached) return cached;
  const fresh = await apiFetch('/applications');
  setCachedData('applications', fresh);
  return fresh;
};

export const createApplication = async (vacancyId, formData) => {
  if (!vacancyId) throw new Error('vacancyId is required');

  const token = localStorage.getItem('mygames_admin_token');
  const url = `${API_BASE}/applications/${vacancyId}`;

  const res = await fetch(url, {
    method: 'POST',
    body: formData,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!res.ok) {
    const text = await res.text();
    let errorData;
    try {
      errorData = JSON.parse(text);
    } catch {
      errorData = { error: text };
    }
    throw new Error(`HTTP ${res.status}: ${errorData.error || errorData.message || 'Unknown'}`);
  }

  const app = await res.json();
  clearCache('applications');
  return app;
};

export const deleteApplication = async (id) => {
  await apiFetch(`/applications/${id}`, { method: 'DELETE' });
  clearCache('applications');
  return true;
};

export const downloadResume = async (filePath) => {
  const fileName = filePath.split('/').pop() || filePath;
  const url = `${API_BASE}/applications/download/${encodeURIComponent(fileName)}`;
  const token = localStorage.getItem('mygames_admin_token');

  if (!token) {
    throw new Error('Токен авторизации не найден');
  }

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('mygames_admin_token');
      localStorage.removeItem('mygames_admin_user');
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      throw new Error('Сессия истекла');
    }
    const err = await res.json().catch(() => ({ message: 'Ошибка сервера' }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }

  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;

  const cd = res.headers.get('Content-Disposition');
  let finalName = fileName;
  if (cd) {
    const match = cd.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
    if (match?.[1]) finalName = match[1].replace(/['"]/g, '');
  }
  link.download = finalName;

  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  }, 100);
};