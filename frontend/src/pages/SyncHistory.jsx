import { useEffect, useState } from 'react';
import { useCustomer } from '../context/CustomerContext';
import syncService from '../services/sync.service';
import Loader from '../components/Loader';
import { fmtDateTime } from '../utils/formatters';

export default function SyncHistory() {
  const { selected } = useCustomer();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    syncService.getHistory(selected._id)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selected]);

  if (!selected) return <div className="py-24 text-center text-gray-400">Select a customer first.</div>;

  const statusBadge = (s) => ({
    completed: 'badge-green',
    failed: 'badge-red',
    running: 'badge-yellow',
    pending: 'badge-gray',
  }[s] || 'badge-gray');

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Sync History</h1>
        <p className="text-sm text-gray-500 mt-0.5">Past sync runs for <span className="font-medium">{selected.name}</span></p>
      </div>

      {loading ? <Loader /> : (
        <div className="card divide-y divide-gray-100">
          {!data?.records?.length ? (
            <p className="text-center text-gray-400 py-12">No sync history yet.</p>
          ) : data.records.map((r) => (
            <div key={r._id} className="px-5 py-4 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={statusBadge(r.status)}>{r.status}</span>
                  {r.triggeredBy && (
                    <span className="text-xs text-gray-400">by {r.triggeredBy.name}</span>
                  )}
                </div>
                <p className="text-sm text-gray-600">{fmtDateTime(r.createdAt)}</p>
                {r.errorMessages?.length > 0 && (
                  <p className="text-xs text-red-500 mt-1">{r.errorMessages[0]}</p>
                )}
              </div>
              <div className="flex gap-4 text-sm shrink-0">
                <div className="text-center">
                  <p className="font-bold text-green-600">{r.summary.joiners}</p>
                  <p className="text-xs text-gray-400">Join</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-blue-600">{r.summary.movers}</p>
                  <p className="text-xs text-gray-400">Move</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-red-600">{r.summary.leavers}</p>
                  <p className="text-xs text-gray-400">Leave</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
