import api from './api';

const detect = async (file) => {
  const form = new FormData();
  form.append('file', file);
  const res = await api.post('/mapping/detect', form);
  return res.data.data; // { columns: [] }
};

const save = async (customerId, mappings) => {
  const res = await api.post('/mapping/save', { customerId, mappings });
  return res.data.data;
};

const get = async (customerId) => {
  const res = await api.get(`/mapping/${customerId}`);
  return res.data.data;
};

export default { detect, save, get };
