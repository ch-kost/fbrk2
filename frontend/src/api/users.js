import { apiClient } from './client';

export const usersApi = {
  list: () => apiClient.get('/users'),
  getById: (id) => apiClient.get(`/users/${id}`),
  update: (id, payload) => apiClient.put(`/users/${id}`, payload),
  block: (id) => apiClient.delete(`/users/${id}`),
};
