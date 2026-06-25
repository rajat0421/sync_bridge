import api from './api';

const getAll = async (customerId, params = {}) => {
  const res = await api.get('/audit', { params: { customerId, ...params } });
  return res.data.data;
};

export default { getAll };
