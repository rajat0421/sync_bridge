import { useEffect, useState } from 'react';
import { Users, X, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import entraService from '../services/entra.service';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

function JsonModal({ user, onClose, customerId }) {
  const [full, setFull] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    entraService.getUser(customerId, user.id)
      .then(setFull)
      .catch(() => toast.error('Failed to fetch user details'))
      .finally(() => setLoading(false));
  }, [user.id, customerId]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <p className="font-semibold text-gray-900">{user.displayName}</p>
            <p className="text-xs text-gray-500 font-mono">{user.userPrincipalName}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-auto p-4">
          {loading ? (
            <Loader />
          ) : (
            <pre className="text-xs text-gray-800 bg-gray-50 rounded-lg p-4 overflow-auto whitespace-pre-wrap font-mono leading-relaxed">
              {JSON.stringify(full, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EntraUsers() {
  const { selected } = useCustomer();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected_user, setSelectedUser] = useState(null);

  const load = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      const data = await entraService.listUsers(selected._id);
      setUsers(data.value || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch Entra users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [selected]);

  if (!selected) {
    return <div className="py-24 text-center text-gray-400">Select a customer first.</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Entra Users</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            First 10 users from <span className="font-medium">{selected.name}</span>'s Entra tenant — click any row to see raw JSON
          </p>
        </div>
        <button className="btn-secondary" onClick={load} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {loading ? <Loader /> : users.length === 0 ? (
        <div className="card p-12 text-center text-gray-400">
          <Users size={32} className="mx-auto mb-3 opacity-40" />
          <p>No users found. Check your Entra connection and permissions.</p>
        </div>
      ) : (
        <div className="card divide-y divide-gray-100">
          {users.map((u) => (
            <button
              key={u.id}
              onClick={() => setSelectedUser(u)}
              className="w-full text-left px-5 py-4 hover:bg-gray-50 transition-colors flex items-center gap-4"
            >
              {/* Avatar */}
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                {u.displayName?.[0]?.toUpperCase() || '?'}
              </div>

              {/* Name + UPN */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{u.displayName}</p>
                <p className="text-xs text-gray-500 font-mono truncate">{u.userPrincipalName}</p>
              </div>

              {/* Department + Title */}
              <div className="hidden md:block flex-1 min-w-0 text-sm text-gray-600 truncate">
                {u.department && <span>{u.department}</span>}
                {u.department && u.jobTitle && <span className="text-gray-300 mx-1">·</span>}
                {u.jobTitle && <span>{u.jobTitle}</span>}
              </div>

              {/* Account status */}
              <div className="shrink-0">
                {u.accountEnabled ? (
                  <span className="badge-green flex items-center gap-1">
                    <CheckCircle size={11} /> Active
                  </span>
                ) : (
                  <span className="badge-red flex items-center gap-1">
                    <XCircle size={11} /> Disabled
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {selected_user && (
        <JsonModal user={selected_user} customerId={selected._id} onClose={() => setSelectedUser(null)} />
      )}
    </div>
  );
}
