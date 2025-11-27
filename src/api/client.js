import { API_BASE } from './config.js';

export const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('mygames_admin_token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = `${API_BASE}${endpoint}`;
  try {
    const res = await fetch(url, { ...options, headers });
    
    if (res.redirected) {
      throw new Error('Unexpected redirect - server is not handling API requests properly');
    }

    if (res.status === 401) {
      localStorage.removeItem('mygames_admin_token');
      localStorage.removeItem('mygames_admin_user');
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      throw new Error('Unauthorized');
    }

    if (res.status === 204) {
      return null;
    }

    if (!res.ok) {
      let errorData;
      try {
        errorData = await res.json();
      } catch {
        errorData = { message: 'Unknown server error' };
      }
      console.error('API Error details:', errorData);
      throw new Error(`HTTP ${res.status}: ${errorData.message || JSON.stringify(errorData)}`);
    }

    return res.json();
  } catch (err) {
    console.error('Network error:', err);
    throw err;
  }
};

export const getCachedData = (key) => {
  try {
    const raw = sessionStorage.getItem(`cache_${key}`);
    if (!raw) return null;

    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp > 300_000) { 
      sessionStorage.removeItem(`cache_${key}`);
      return null;
    }
    return data;
  } catch (e) {
    console.warn(`Ошибка чтения кэша "${key}":`, e);
    sessionStorage.removeItem(`cache_${key}`);
    return null;
  }
};
  
export const setCachedData = (key, data) => {
  try {
    sessionStorage.setItem(`cache_${key}`, JSON.stringify({
      data,
      timestamp: Date.now()
    }));
  } catch (e) {
    console.warn(`Не удалось сохранить кэш "${key}":`, e);
  }
};

export const clearCache = (key = null) => {
  if (key) {
    sessionStorage.removeItem(`cache_${key}`);
  } else {
    Object.keys(sessionStorage)
      .filter(k => k.startsWith('cache_'))
      .forEach(k => sessionStorage.removeItem(k));
  }
};