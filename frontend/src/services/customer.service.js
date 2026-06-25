import api from './api';

const getAll = async () => {
  const res = await api.get('/customers');
  return res.data.data;
};

const create = async (data) => {
  const res = await api.post('/customers', data);
  return res.data.data;
};

const update = async (id, data) => {
  const res = await api.put(`/customers/${id}`, data);
  return res.data.data;
};

const remove = async (id) => {
  await api.delete(`/customers/${id}`);
};

const getMembers = async (tenantId) => {
  const res = await api.get(`/customers/${tenantId}/members`);
  return res.data.data;
};

const addMember = async (tenantId, data) => {
  const res = await api.post(`/customers/${tenantId}/members`, data);
  return res.data.data;
};

const removeMember = async (tenantId, userId) => {
  await api.delete(`/customers/${tenantId}/members/${userId}`);
};

export default { getAll, create, update, remove, getMembers, addMember, removeMember };
