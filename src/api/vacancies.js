import { apiFetch, getCachedData, setCachedData, clearCache } from './client.js';

export const getVacancies = async () => {
  const cached = getCachedData('vacancies');
  if (cached) return cached;
  const fresh = await apiFetch('/vacancies');
  setCachedData('vacancies', fresh);
  return fresh;
};

export const createVacancy = async (data) => {
  const result = await apiFetch('/vacancies', { method: 'POST', body: JSON.stringify(data) });
  clearCache('vacancies');
  return result;
};

export const updateVacancy = async (id, data) => {
  const result = await apiFetch(`/vacancies/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  clearCache('vacancies');
  return result;
};

export const deleteVacancy = async (id) => {
  await apiFetch(`/vacancies/${id}`, { method: 'DELETE' });
  clearCache('vacancies');
  return true;
};