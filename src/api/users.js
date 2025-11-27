import { apiFetch, getCachedData, setCachedData, clearCache } from './client.js';

export const getMe = async () => {
  const cached = getCachedData('me');
  if (cached) return cached;
  const data = await apiFetch('/user');
  setCachedData('me', data);
  return data;
};

export const createUser = async (data) => {
  const result = await apiFetch('/users', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  clearCache('users');
  return result;
};

export const getUsers = async () => {
  const cached = getCachedData('users');
  if (cached) return cached;
  const data = await apiFetch('/users');
  setCachedData('users', data);
  return data;
};


export const updateMyPassword = async (data) => {
  const result = await apiFetch('/user/password', {
    method: 'POST',
    body: JSON.stringify(data)
  });
  clearCache('me');
  return result;
};

export const updateUser = async (id, data) => {
  const result = await apiFetch(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
  clearCache('users');
  clearCache('me'); 
  return result;
};

export const deleteUser = async (id) => {
  await apiFetch(`/users/${id}`, { method: 'DELETE' });
  clearCache('users');
  return true;
};