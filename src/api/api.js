import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api', // change if backend is hosted elsewhere
});

export const getStats = () => API.get('/stats');
export const getLeads = () => API.get('/leads');
