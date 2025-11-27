import { API_BASE } from './config.js';
import { clearCache } from './client.js';

const getToken = () => localStorage.getItem('mygames_admin_token');

const apiFormData = async (url, options = {}) => {
  const token = getToken();
  if (!token) throw new Error('Unauthorized');

  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (res.redirected) {
    const errorText = await res.text();
    throw new Error(`Unexpected redirect to ${res.url}. Server response: ${errorText}`);
  }

  if (!res.ok) {
    let errorData;
    try {
      errorData = await res.json();
    } catch {
      errorData = { message: await res.text() };
    }
    throw new Error(`HTTP ${res.status}: ${errorData.message || JSON.stringify(errorData)}`);
  }

  return res.json();
};

export const getGames = async () => {
  const { getCachedData, setCachedData } = await import('./client.js');
  const cached = getCachedData('games');
  if (cached) return cached;
  const fresh = await import('./client.js').then(m => m.apiFetch('/games'));
  setCachedData('games', fresh);
  return fresh;
};

export const createGame = async (gameData, coverFile, screenshotFiles = []) => {
  const formData = new FormData();
  formData.append('name', gameData.name.trim());
  formData.append('about_game', gameData.about_game?.trim() || '');
  formData.append('trailer_link', gameData.trailer_link?.trim() || '');

  gameData.genres?.forEach(genre => formData.append('genres[]', genre));
  gameData.platforms?.forEach(platform => formData.append('platforms[]', platform));

  const validLinks = (gameData.links || []).filter(link =>
    link.url?.trim() && link.url.startsWith('http')
  );
  if (validLinks.length) {
    formData.append('links', JSON.stringify(validLinks));
  }

  if (coverFile?.file) {
    formData.append('main_image', coverFile.file);
  } else if (coverFile instanceof File) {
    formData.append('main_image', coverFile);
  }

  screenshotFiles.forEach(file => {
    if (file?.file instanceof File) {
      formData.append('screenshots[]', file.file);
    } else if (file instanceof File) {
      formData.append('screenshots[]', file);
    }
  });

  const result = await apiFormData(`${API_BASE}/games`, {
    method: 'POST',
    body: formData,
  });

  clearCache('games');
  return result;
};

export const updateGame = async (
  id,
  gameData,
  coverFile = null,
  newScreenshotFiles = [],
  deleteCover = false,
  remainingExistingScreens = []
) => {
  const formData = new FormData();
  formData.append('_method', 'PUT'); 

  formData.append('name', gameData.name.trim());
  formData.append('about_game', gameData.about_game?.trim() || '');
  formData.append('trailer_link', gameData.trailer_link?.trim() || '');

  gameData.genres?.forEach(genre => formData.append('genres[]', genre));
  gameData.platforms?.forEach(platform => formData.append('platforms[]', platform));

  const validLinks = (gameData.links || []).filter(link =>
    link.url?.trim() && link.url.startsWith('http')
  );
  if (validLinks.length) {
    formData.append('links', JSON.stringify(validLinks));
  }

  if (deleteCover) formData.append('delete_main_image', '1');

  if (coverFile && coverFile !== 'DELETE') {
    if (coverFile instanceof File) {
      formData.append('main_image', coverFile);
    } else if (coverFile?.file instanceof File) {
      formData.append('main_image', coverFile.file);
    }
  }

  newScreenshotFiles.forEach(file => {
    if (file instanceof File) {
      formData.append('screenshots[]', file);
    } else if (file?.file instanceof File) {
      formData.append('screenshots[]', file.file);
    }
  });

  remainingExistingScreens.forEach(id => {
    formData.append('keep_screenshots[]', id);
  });

  const result = await apiFormData(`${API_BASE}/games/${id}`, {
    method: 'POST',
    body: formData,
  });

  clearCache('games');
  return result;
};

export const deleteGame = async (id) => {
  const { apiFetch } = await import('./client.js');
  await apiFetch(`/games/${id}`, { method: 'DELETE' });
  clearCache('games');
  return true;
};

export const getGameData = async () => {
  const { getCachedData, setCachedData } = await import('./client.js');
  
  const cached = getCachedData('gameData'); 
  if (cached) return cached;

  const { apiFetch } = await import('./client.js');
  const fresh = await apiFetch('/games/data');
  
  setCachedData('gameData', fresh); 
  return fresh;
};