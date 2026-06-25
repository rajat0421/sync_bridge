import api from './api';

const connect = async ({ customerId, tenantId, clientId, clientSecret }) => {
  const res = await api.post('/entra/connect', { customerId, tenantId, clientId, clientSecret });
  return res.data.data;
};

const getStatus = async (customerId) => {
  const res = await api.get(`/entra/status/${customerId}`);
  return res.data.data;
};

const test = async (customerId) => {
  const res = await api.post(`/entra/test/${customerId}`);
  return res.data.data;
};

const listUsers = async (customerId) => {
  const res = await api.get(`/entra/users/${customerId}`);
  return res.data.data;
};

const getUser = async (customerId, userId) => {
  const res = await api.get(`/entra/users/${customerId}/${userId}`);
  return res.data.data;
};

export default { connect, getStatus, test, listUsers, getUser };
