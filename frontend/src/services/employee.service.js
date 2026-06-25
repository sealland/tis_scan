import api from './api';

export async function searchEmployees(search) {
  const { data } = await api.get('/employees', { params: { search } });
  return data.data;
}
