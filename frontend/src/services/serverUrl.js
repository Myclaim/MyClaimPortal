// The one place that knows where the backend is.
export const API_URL = (import.meta.env.VITE_API_URL
  || (import.meta.env.DEV ? 'http://localhost:5005/api' : 'https://myclaimportal.onrender.com/api')).replace(/\/$/, '');

// Same server without /api: uploaded files and live updates
export const SERVER_URL = API_URL.replace(/\/api$/, '');
