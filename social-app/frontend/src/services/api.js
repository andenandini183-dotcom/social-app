import axios from 'axios';

const RAW_API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
export const API_ORIGIN = RAW_API_URL.replace(/\/api$/, '');

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  const path = url.startsWith('/') ? url : `/${url}`;
  return API_ORIGIN ? `${API_ORIGIN}${path}` : path;
}

const api = axios.create({
  baseURL: API_ORIGIN ? `${API_ORIGIN}/api` : '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tp_social_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  signup: (payload) => api.post('/auth/signup', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
};

export const postsAPI = {
  getPosts: (params = {}) => api.get('/posts', { params }).then((r) => r.data),
  getPostById: (id) => api.get(`/posts/${id}`).then((r) => r.data),
  createPost: (formData, onUploadProgress) =>
    api
      .post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      })
      .then((r) => r.data),
  deletePost: (id) => api.delete(`/posts/${id}`).then((r) => r.data),
  likePost: (id) => api.post(`/posts/${id}/like`).then((r) => r.data),
  unlikePost: (id) => api.delete(`/posts/${id}/like`).then((r) => r.data),
  getComments: (id) => api.get(`/posts/${id}/comments`).then((r) => r.data),
  addComment: (id, text) => api.post(`/posts/${id}/comments`, { text }).then((r) => r.data),
};

export default api;
