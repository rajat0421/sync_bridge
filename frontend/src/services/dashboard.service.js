import api from './api';

const getStats = async (customerId) => {
  const res = await api.get('/dashboard/stats', { params: { customerId } });
  return res.data.data;
};

export default { getStats };
