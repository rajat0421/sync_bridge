import { useEffect, useState } from 'react';
import { useCustomer } from '../context/CustomerContext';
import auditService from '../services/audit.service';
import Loader from '../components/Loader';
import { fmtDateTime } from '../utils/formatters';
import { ACTION_LABELS } from '../utils/constants';

export default function AuditLogs() {
  const { selected } = useCustomer();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    auditService.getAll(selected._id, filter ? { action: filter } : {})
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selected, filter]);

  if (!selected) return <div className="py-24 text-center text-gray-400">Select a customer first.</div>;

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Audit Logs</h1>
          <p className="text-sm text-gray-500 mt-0.5">All identity changes for <span className="font-medium">{selected.name}</span></p>
        </div>
        <select className="input w-auto text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All actions</option>
          {Object.keys(ACTION_LABELS).map((k) => (
            <option key={k} value={k}>{ACTION_LABELS[k].label}</option>
          ))}
        </select>
      </div>

      {loading ? <Loader /> : (
        <div className="card divide-y divide-gray-100">
          {!data?.logs?.length ? (
            <p className="text-center text-gray-400 py-12">No audit entries yet.</p>
          ) : data.logs.map((log) => {
            const meta = ACTION_LABELS[log.action] || { label: log.action, className: 'badge-gray' };
            return (
              <div key={log._id} className="px-5 py-3 flex items-start gap-3 text-sm">
                <span className={`${meta.className} mt-0.5 shrink-0`}>{meta.label}</span>
                <div className="flex-1 min-w-0">
                  <span className="font-medium text-gray-900">{log.displayName || log.correlationKey}</span>
                  {log.details && (
                    <span className="text-gray-400 ml-2 text-xs truncate">
                      {typeof log.details === 'object' ? JSON.stringify(log.details) : log.details}
                    </span>
                  )}
                  {log.errorMessage && <p className="text-red-500 text-xs mt-0.5">{log.errorMessage}</p>}
                </div>
                <div className="text-right shrink-0">
                  <span className={log.status === 'success' ? 'badge-green' : log.status === 'failed' ? 'badge-red' : 'badge-gray'}>
                    {log.status}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">{fmtDateTime(log.createdAt)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
