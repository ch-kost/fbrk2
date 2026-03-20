import { apiClient } from './client';

export const demoApi = {
  sellerOrAdmin: () => apiClient.get('/demo/seller-or-admin'),
  adminOnly: () => apiClient.get('/demo/admin-only'),
};
