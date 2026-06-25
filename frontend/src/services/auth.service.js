import api from './api';

export async function login(empCode) {
  const { data } = await api.post('/auth/login', { empCode });
  return data.data;
}

export async function getMe() {
  const { data } = await api.get('/auth/me');
  return data.data;
}

export async function logout() {
  await api.post('/auth/logout');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}
