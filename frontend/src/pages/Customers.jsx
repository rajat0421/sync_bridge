import { useEffect, useState } from 'react';
import { Plus, Pencil, Building2 } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import customerService from '../services/customer.service';
import toast from 'react-hot-toast';

function CustomerModal({ customer, onSave, onClose }) {
  const [form, setForm] = useState({
    name: customer?.name || '',
    domain: customer?.domain || '',
    contactEmail: customer?.contactEmail || '',
    notes: customer?.notes || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card p-6 max-w-md w-full">
        <h2 className="font-semibold text-gray-900 mb-5">{customer ? 'Edit Customer' : 'New Customer'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Company name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Domain</label>
            <input className="input" placeholder="contoso.com" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} required />
          </div>
          <div>
            <label className="label">Contact email</label>
            <input type="email" className="input" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex gap-3 justify-end pt-1">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Customers() {
  const { customers, refresh, select } = useCustomer();
  const [modal, setModal] = useState(null); // null | 'new' | customer object

  useEffect(() => { refresh(); }, []);

  const handleSave = async (form) => {
    try {
      if (modal && typeof modal === 'object') {
        await customerService.update(modal._id, form);
        toast.success('Customer updated');
      } else {
        const created = await customerService.create(form);
        select(created);
        toast.success('Customer created');
      }
      await refresh();
      setModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save customer');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage MSP client tenants</p>
        </div>
        <button className="btn-primary" onClick={() => setModal('new')}>
          <Plus size={16} /> Add Customer
        </button>
      </div>

      {customers.length === 0 ? (
        <div className="card p-12 text-center text-gray-400">
          <Building2 size={32} className="mx-auto mb-3 opacity-40" />
          <p>No customers yet. Add your first client.</p>
        </div>
      ) : (
        <div className="card divide-y divide-gray-100">
          {customers.map((c) => (
            <div key={c._id} className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="font-medium text-gray-900">{c.name}</p>
                <p className="text-sm text-gray-500">{c.domain}</p>
                {c.contactEmail && <p className="text-xs text-gray-400">{c.contactEmail}</p>}
              </div>
              <div className="flex items-center gap-2">
                <span className={c.isActive ? 'badge-green' : 'badge-gray'}>{c.isActive ? 'Active' : 'Inactive'}</span>
                <button onClick={() => setModal(c)} className="btn-ghost p-2"><Pencil size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <CustomerModal
          customer={typeof modal === 'object' ? modal : null}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
