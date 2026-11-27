import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';
export const errFields = (e) => e?.response?.data?.fields || {};
export const img = (src) => src || '';

export default api;
