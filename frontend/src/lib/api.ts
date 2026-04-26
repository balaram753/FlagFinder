import axios from 'axios';
import type { ApiKey } from '../store/keysStore';

const api = axios.create({ baseURL: '/api' });

// Keys
export const fetchKeys = () => api.get<ApiKey[]>('/keys').then((r) => r.data);
export const createKey = (data: { provider: string; label: string; apiKey: string; model?: string }) =>
  api.post<ApiKey>('/keys', data).then((r) => r.data);
export const updateKey = (id: string, data: Partial<{ label: string; apiKey: string; model: string }>) =>
  api.put(`/keys/${id}`, data).then((r) => r.data);
export const deleteKey = (id: string) => api.delete(`/keys/${id}`);
export const testKey = (id: string) =>
  api.post<{ ok: boolean; message: string }>(`/keys/${id}/test`).then((r) => r.data);

// History
export const fetchHistory = (page = 1, limit = 20) =>
  api.get('/history', { params: { page, limit } }).then((r) => r.data);
export const fetchAnalysis = (id: string) => api.get(`/history/${id}`).then((r) => r.data);
export const deleteAnalysis = (id: string) => api.delete(`/history/${id}`);
export const clearHistory = () => api.delete('/history');

// Health
export const checkHealth = () => api.get('/health').then((r) => r.data);
