import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE_URL = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : 'http://localhost:5000/api';

// Returns an axios instance with the base API URL
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Builds the Authorization header using the token saved in localStorage
export function authHeaders() {
  const token = localStorage.getItem('token');
  return {
    headers: {
      Authorization: token ? 'Bearer ' + token : '',
    },
  };
}

// Reads an image file selected by the user and converts it to a Base64 data URL
export function readImageFile(file, onLoad, onError) {
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    onError('Please select a valid image file.');
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    onError('Image must be smaller than 2 MB.');
    return;
  }

  onError('');
  const reader = new FileReader();
  reader.onloadend = function () {
    onLoad(reader.result);
  };
  reader.readAsDataURL(file);
}

export { API_BASE_URL };
export default api;

