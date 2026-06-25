import { useEffect, useState } from 'react';
import { Plus, Users, ChevronDown, ChevronRight, Trash2, UserPlus, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import customerService from '../services/customer.service';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

function NewTenantModal({ onSave, onClose }) {
  const [form, setForm] = useState({ name: '', domain: '', contactEmail: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { await onSave(form); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card p-6 max-w-md w-full">
        <h2 className="font-semibold text-gray-900 mb-5">Create New Tenant</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Company name</label>
            <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Domain</label>
            <input className="input" placeholder="contoso.com" value={form.domain} onChange={e => setForm({ ...form, domain: e.target.value })} required />
          </div>
          <div>
            <label className="label">Contact email</label>
            <input type="email" className="input" value={form.contactEmail} onChange={e => setForm({ ...form, contactEmail: e.target.value })} />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex gap-3 justify-end pt-1">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Creating…' : 'Create Tenant'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddMemberModal({ tenantId, onAdded, onClose }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('viewer');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await customerService.addMember(tenantId, { email, role });
      toast.success(`${email} added to tenant`);
      onAdded();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add user');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card p-6 max-w-sm w-full">
        <h2 className="font-semibold text-gray-900 mb-1">Add User to Tenant</h2>
        <p className="text-sm text-gray-500 mb-4">The user must have already registered on Sync Bridge.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Registered email</label>
            <input type="email" className="input" placeholder="user@company.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Role in this tenant</label>
            <select className="input" value={role} onChange={e => setRole(e.target.value)}>
              <option value="viewer">Viewer — read only</option>
              <option value="admin">Admin — full access</option>
            </select>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Adding…' : 'Add User'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TenantRow({ tenant, onUpdated }) {
  const [open, setOpen] = useState(false);
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);

  const loadMembers = async () => {
    if (!open) return;
    setLoadingMembers(true);
    try { setMembers(await customerService.getMembers(tenant._id)); }
    catch {}
    finally { setLoadingMembers(false); }
  };

  useEffect(() => { loadMembers(); }, [open]);

  const handleRemoveMember = async (userId, name) => {
    if (!confirm(`Remove ${name} from this tenant?`)) return;
    try {
      await customerService.removeMember(tenant._id, userId);
      toast.success('User removed');
      loadMembers();
    } catch { toast.error('Failed to remove'); }
  };

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-4 px-5 py-4 bg-white hover:bg-gray-50 transition-colors"
      >
        <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 font-bold text-sm flex items-center justify-center shrink-0">
          {tenant.name[0].toUpperCase()}
        </div>
        <div className="flex-1 text-left min-w-0">
          <p className="font-medium text-gray-900">{tenant.name}</p>
          <p className="text-xs text-gray-500">{tenant.domain}</p>
        </div>
        <span className={tenant.isActive ? 'badge-green' : 'badge-gray'}>{tenant.isActive ? 'Active' : 'Inactive'}</span>
        {open ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
      </button>

      {open && (
        <div className="border-t border-gray-100 bg-gray-50 px-5 py-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
              <Users size={14} /> Members
            </p>
            <button
              className="btn-secondary py-1 text-xs"
              onClick={() => setShowAddMember(true)}
            >
              <UserPlus size={13} /> Add User
            </button>
          </div>

          {loadingMembers ? (
            <p className="text-xs text-gray-400 py-2">Loading…</p>
          ) : members.length === 0 ? (
            <p className="text-xs text-gray-400 py-2">No users yet. Add one above.</p>
          ) : (
            <div className="space-y-2">
              {members.map((m) => (
                <div key={m._id} className="flex items-center gap-3 bg-white rounded-lg px-3 py-2.5 border border-gray-100">
                  <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                    {m.userId?.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{m.userId?.name}</p>
                    <p className="text-xs text-gray-500 truncate">{m.userId?.email}</p>
                  </div>
                  <span className={m.role === 'admin' ? 'badge-blue' : 'badge-gray'}>{m.role}</span>
                  <button
                    onClick={() => handleRemoveMember(m.userId?._id, m.userId?.name)}
                    className="text-gray-300 hover:text-red-500 transition-colors ml-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showAddMember && (
        <AddMemberModal
          tenantId={tenant._id}
          onAdded={loadMembers}
          onClose={() => setShowAddMember(false)}
        />
      )}
    </div>
  );
}

export default function AdminConsole() {
  const { user, refreshTenants } = useAuth();
  const navigate = useNavigate();
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showNew, setShowNew] = useState(false);

  useEffect(() => {
    if (user?.role !== 'superadmin') { navigate('/dashboard'); return; }
    load();
  }, [user]);

  const load = async () => {
    setLoading(true);
    try { setTenants(await customerService.getAll()); }
    catch {}
    finally { setLoading(false); }
  };

  const handleCreate = async (form) => {
    try {
      await customerService.create(form);
      toast.success('Tenant created');
      await load();
      await refreshTenants();
      setShowNew(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create tenant');
    }
  };

  if (user?.role !== 'superadmin') return null;

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Admin Console</h1>
          <p className="text-sm text-gray-500 mt-0.5">Create tenants and manage user access</p>
        </div>
        <button className="btn-primary" onClick={() => setShowNew(true)}>
          <Plus size={16} /> New Tenant
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm">Loading…</p>
      ) : tenants.length === 0 ? (
        <div className="card p-12 text-center text-gray-400">
          <Building2 size={32} className="mx-auto mb-3 opacity-40" />
          <p>No tenants yet. Create your first one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tenants.map(t => <TenantRow key={t._id} tenant={t} onUpdated={load} />)}
        </div>
      )}

      {showNew && <NewTenantModal onSave={handleCreate} onClose={() => setShowNew(false)} />}
    </div>
  );
}
