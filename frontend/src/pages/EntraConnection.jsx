import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Loader2, ExternalLink, Eye, EyeOff, Info, AlertTriangle } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import entraService from '../services/entra.service';
import EntraStatusCard from '../components/EntraStatusCard';
import toast from 'react-hot-toast';

const REQUIRED_PERMISSIONS = [
  { name: 'User.ReadWrite.All',         type: 'Application', description: 'Create, update, disable Entra users' },
  { name: 'GroupMember.ReadWrite.All',  type: 'Application', description: 'Add / remove group memberships' },
  { name: 'Directory.Read.All',         type: 'Application', description: 'Read directory info for correlation' },
];

export default function EntraConnection() {
  const { selected } = useCustomer();
  const [status, setStatus] = useState(null);
  const [form, setForm] = useState({ tenantId: '', clientId: '', clientSecret: '' });
  const [showSecret, setShowSecret] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (!selected) return;
    entraService.getStatus(selected._id)
      .then((data) => {
        setStatus(data);
        setForm({ tenantId: data.tenantId || '', clientId: data.clientId || '', clientSecret: '' });
      })
      .catch(() => {});
  }, [selected]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected) return toast.error('Select a customer first');
    setSaving(true);
    try {
      await entraService.connect({ customerId: selected._id, ...form });
      toast.success('Entra connection saved');
      const updated = await entraService.getStatus(selected._id);
      setStatus(updated);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save connection');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!selected) return;
    setTesting(true);
    try {
      await entraService.test(selected._id);
      toast.success('Connection test passed!');
      const updated = await entraService.getStatus(selected._id);
      setStatus(updated);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Connection test failed');
      const updated = await entraService.getStatus(selected._id).catch(() => status);
      setStatus(updated);
    } finally {
      setTesting(false);
    }
  };

  if (!selected) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-gray-400">Select a customer from the sidebar to configure Entra.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Entra Connection</h1>
        <p className="text-sm text-gray-500 mt-0.5">Connect <span className="font-medium">{selected.name}</span> via Microsoft Entra App Registration</p>
      </div>

      {/* How-to guide */}
      <div className="card p-5 mb-5 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <Info size={16} className="text-blue-600 mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-medium text-blue-900 mb-2">How to set up the App Registration</p>
            <ol className="space-y-1 text-blue-800 list-decimal list-inside">
              <li>
                Go to{' '}
                <a
                  href="https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade"
                  target="_blank" rel="noreferrer"
                  className="underline font-medium inline-flex items-center gap-1"
                >
                  Azure Portal → App Registrations <ExternalLink size={11} />
                </a>
              </li>
              <li>Click <strong>New registration</strong> — give it any name (e.g. "Sync Bridge")</li>
              <li>In <strong>Certificates &amp; secrets</strong> → New client secret → copy the <strong>Value</strong> (not the Secret ID)</li>
              <li>In <strong>API permissions</strong> → Add the permissions below → <strong>Grant admin consent</strong></li>
              <li>Copy the <strong>Directory (tenant) ID</strong> and <strong>Application (client) ID</strong> from the Overview page</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Required permissions */}
      <div className="card p-5 mb-5">
        <p className="text-sm font-medium text-gray-700 mb-3">Required API Permissions (Application type)</p>
        <div className="space-y-2">
          {REQUIRED_PERMISSIONS.map((p) => (
            <div key={p.name} className="flex items-start gap-3 text-sm">
              <CheckCircle size={14} className="text-green-500 mt-0.5 shrink-0" />
              <div>
                <span className="font-mono font-medium text-gray-900">{p.name}</span>
                <span className="text-gray-400 ml-2 text-xs">({p.type})</span>
                <p className="text-gray-500 text-xs">{p.description}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-start gap-2 text-xs text-yellow-700 bg-yellow-50 rounded-lg px-3 py-2">
          <AlertTriangle size={13} className="mt-0.5 shrink-0" />
          Admin consent must be granted by a Global Administrator for Application permissions to take effect.
        </div>
      </div>

      {/* Current status */}
      {status && (
        <div className="card p-4 mb-5 flex items-center justify-between gap-4">
          <EntraStatusCard status={status} />
          <button
            type="button"
            className="btn-secondary"
            onClick={handleTest}
            disabled={testing}
          >
            {testing ? <><Loader2 size={14} className="animate-spin" /> Testing…</> : 'Test Connection'}
          </button>
        </div>
      )}

      {/* Credentials form */}
      <div className="card p-5">
        <h2 className="font-medium text-gray-900 mb-4">App Registration Credentials</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">
              Directory (Tenant) ID
              <span className="text-gray-400 font-normal ml-1">— from the App Overview page</span>
            </label>
            <input
              className="input font-mono"
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              value={form.tenantId}
              onChange={(e) => setForm({ ...form, tenantId: e.target.value.trim() })}
              required
            />
          </div>

          <div>
            <label className="label">
              Application (Client) ID
              <span className="text-gray-400 font-normal ml-1">— from the App Overview page</span>
            </label>
            <input
              className="input font-mono"
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value.trim() })}
              required
            />
          </div>

          <div>
            <label className="label">
              Client Secret Value
              <span className="text-gray-400 font-normal ml-1">— the <strong>Value</strong> column, not Secret ID</span>
            </label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                className="input pr-10 font-mono"
                placeholder={status ? 'Leave blank to keep existing secret' : 'Paste your client secret value here'}
                value={form.clientSecret}
                onChange={(e) => setForm({ ...form, clientSecret: e.target.value })}
                required={!status}
              />
              <button
                type="button"
                onClick={() => setShowSecret((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showSecret ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">Stored encrypted (AES-256) — never exposed after saving.</p>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : 'Save Connection'}
            </button>
            {status && (
              <button type="button" className="btn-secondary" onClick={handleTest} disabled={testing}>
                {testing ? 'Testing…' : 'Test Now'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
