import { api } from './api';

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  return api.get(endpoint, options);
}
