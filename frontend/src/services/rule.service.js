import api from './api';

const getAll = async (customerId) => {
  const res = await api.get('/rules', { params: { customerId } });
  return res.data.data;
};

const create = async (data) => {
  const res = await api.post('/rules', data);
  return res.data.data;
};

const update = async (id, data) => {
  const res = await api.put(`/rules/${id}`, data);
  return res.data.data;
};

const remove = async (id) => {
  await api.delete(`/rules/${id}`);
};

export default { getAll, create, update, remove };
