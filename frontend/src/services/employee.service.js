import api from './api';

const getAll = async (customerId, page = 1) => {
  const res = await api.get('/employees', { params: { customerId, page, limit: 50 } });
  return res.data.data;
};

const upload = async (customerId, file) => {
  const form = new FormData();
  form.append('file', file);
  form.append('customerId', customerId);
  const res = await api.post('/employees/upload', form);
  return res.data.data;
};

export default { getAll, upload };
