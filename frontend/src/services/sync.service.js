import api from './api';

const preview = async (customerId, file) => {
  const form = new FormData();
  form.append('file', file);
  form.append('customerId', customerId);
  const res = await api.post('/sync/preview', form);
  return res.data.data; // { joiners, movers, leavers, syncId }
};

const run = async (customerId, file) => {
  const form = new FormData();
  form.append('file', file);
  form.append('customerId', customerId);
  const res = await api.post('/sync/run', form);
  return res.data.data;
};

const getHistory = async (customerId, page = 1) => {
  const res = await api.get('/sync/history', { params: { customerId, page, limit: 20 } });
  return res.data.data;
};

export default { preview, run, getHistory };
