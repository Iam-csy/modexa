// Settings that the app needs in more than one place.
// The API address comes from an environment variable, never from the code.

// In production set VITE_API_URL (e.g. https://your-api.onrender.com/api).
// In development it is empty, so we use "/api" and Vite forwards it to the server.
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const PAGE_SIZE = 6;
export const MAX_COMPARE_MODELS = 4;
export const MIN_COMPARE_MODELS = 2;
export const COMPARE_STORAGE_KEY = 'modelscope.comparison';

// Starting values for the cost simulator form
export const SIMULATOR_DEFAULTS = {
  inputTokens: '1000',
  outputTokens: '500',
  requestsPerDay: '1000',
  days: '30',
};
