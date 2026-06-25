import api from './api';

const getAll = async (customerId, page = 1, limit = 20) => {
  const res = await api.get('/uploads', { params: { customerId, page, limit } });
  return res.data.data;
};

const getDownloadUrl = (id) => `/api/uploads/${id}/download`;

export default { getAll, getDownloadUrl };
