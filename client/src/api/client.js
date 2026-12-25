import axios from 'axios';

const TOKEN_KEY = 'shelflife_token';
export const SESSION_ENDED = 'shelflife:session-ended';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  // Free hosting can take up to a minute to wake up
  timeout: 60000,
});

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 while holding a token means the session has expired
    if (error.response?.status === 401 && getToken()) {
      clearToken();
      window.dispatchEvent(new Event(SESSION_ENDED));
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error) {
  if (error.response)
    return error.response.data?.message || 'Something went wrong. Please try again.';
  return 'Cannot reach the server. Check your connection and try again.';
}

export default client;
