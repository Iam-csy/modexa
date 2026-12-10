import axios from 'axios';
import { API_BASE_URL } from '../config';

// One axios instance for the whole app.
// The timeout is long because free hosting can take a while to wake up.
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Turns any axios error into a message we can show on screen
export function getErrorMessage(error) {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  if (error.code === 'ERR_NETWORK') {
    return 'Cannot reach the server. Check that the API is running and VITE_API_URL is correct.';
  }
  return error.message || 'Something went wrong';
}

// Each function returns the JSON body: { success, message, data, pagination? }

export const fetchModels = (params) => api.get('/models', { params }).then((res) => res.data);
export const fetchCapabilities = () => api.get('/models/capabilities').then((res) => res.data);
export const fetchModel = (id) => api.get(`/models/${id}`).then((res) => res.data);
export const fetchCompareModels = (ids) =>
  api.get('/models/compare', { params: { ids: ids.join(',') } }).then((res) => res.data);

export const fetchProviders = () => api.get('/providers').then((res) => res.data);

export const calculateCost = (payload) => api.post('/simulator/calculate', payload).then((res) => res.data);
export const compareCosts = (payload) => api.post('/simulator/compare', payload).then((res) => res.data);

export const fetchOverview = () => api.get('/analytics/overview').then((res) => res.data);
export const fetchPricing = () => api.get('/analytics/pricing').then((res) => res.data);
