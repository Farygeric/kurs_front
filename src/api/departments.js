import { apiFetch, getCachedData, setCachedData, clearCache } from './client.js';

export const getDepartments = async () => {
  const cached = getCachedData('departments');
  if (cached) return cached;
  const fresh = await apiFetch('/departments');
  setCachedData('departments', fresh);
  return fresh;
};

export const createDepartment = async (data) => {
  const result = await apiFetch('/departments', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  clearCache('departments');
  return result;
};

export const deleteDepartment = async (id) => {
  const result = await apiFetch(`/departments/${id}`, {
    method: 'DELETE'
  });
  clearCache('departments');
  return result;
};

export const updateDepartment = async (id, data) => {
  const result = await apiFetch(`/departments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
  clearCache('departments');
  return result;
};