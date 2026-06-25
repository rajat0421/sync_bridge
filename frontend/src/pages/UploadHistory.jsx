import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, RefreshCw, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import uploadService from '../services/upload.service';
import toast from 'react-hot-toast';

const TYPE_LABELS = { preview: 'Preview', run: 'Sync Run', null: 'Upload' };
const TYPE_BADGE = { preview: 'badge-blue', run: 'badge-green', null: 'badge-gray' };

function SyncBadge({ syncRecord }) {
  if (!syncRecord) return <span className="badge-gray">No sync</span>;
  const icons = { completed: <CheckCircle size={11} />, failed: <XCircle size={11} />, running: <RefreshCw size={11} className="animate-spin" /> };
  const badges = { completed: 'badge-green', failed: 'badge-red', running: 'badge-blue' };
  return (
    <span className={badges[syncRecord.status] || 'badge-gray'}>
      {icons[syncRecord.status]}
      {syncRecord.status}
    </span>
  );
}

function SyncSummary({ syncRecord }) {
  if (!syncRecord?.summary) return null;
  const { joiners = 0, movers = 0, leavers = 0 } = syncRecord.summary;
  return (
    <div className="flex gap-3 text-xs text-gray-500">
      <span className="text-green-600 font-medium">+{joiners} joiners</span>
      <span className="text-blue-600 font-medium">~{movers} movers</span>
      <span className="text-red-500 font-medium">-{leavers} leavers</span>
    </div>
  );
}

function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function UploadHistory() {
  const { selected } = useCustomer();
  const [data, setData] = useState({ uploads: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 15;

  const load = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      const result = await uploadService.getAll(selected._id, page, limit);
      setData(result);
    } catch {
      toast.error('Failed to load upload history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { setPage(1); }, [selected?._id]);
  useEffect(() => { load(); }, [selected?._id, page]);

  const totalPages = Math.ceil(data.total / limit);

  if (!selected) {
    return (
      <div className="card p-12 text-center text-gray-400">
        <FileSpreadsheet size={32} className="mx-auto mb-3 opacity-40" />
        <p>Select a tenant to view upload history.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Upload History</h1>
          <p className="text-sm text-gray-500 mt-0.5">Every Excel file uploaded — download any as the source of truth</p>
        </div>
        <button className="btn-secondary" onClick={load} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {loading && data.uploads.length === 0 ? (
        <p className="text-gray-400 text-sm">Loading…</p>
      ) : data.uploads.length === 0 ? (
        <div className="card p-12 text-center text-gray-400">
          <FileSpreadsheet size={32} className="mx-auto mb-3 opacity-40" />
          <p>No uploads yet for this tenant.</p>
        </div>
      ) : (
        <>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">File</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Sync result</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Uploaded by</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Size</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.uploads.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileSpreadsheet size={15} className="text-green-600 shrink-0" />
                        <span className="text-gray-800 font-medium truncate max-w-[200px]" title={u.originalName}>
                          {u.originalName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={TYPE_BADGE[u.syncType] || 'badge-gray'}>
                        {TYPE_LABELS[u.syncType] || 'Upload'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <SyncBadge syncRecord={u.syncId} />
                        <SyncSummary syncRecord={u.syncId} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {u.uploadedBy?.name || '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {formatBytes(u.fileSize)}
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={uploadService.getDownloadUrl(u._id)}
                        download={u.originalName}
                        className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
                        title="Download original file"
                      >
                        <Download size={13} />
                        Download
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
              <span>Showing {(page - 1) * limit + 1}–{Math.min(page * limit, data.total)} of {data.total}</span>
              <div className="flex gap-2">
                <button className="btn-secondary py-1" onClick={() => setPage(p => p - 1)} disabled={page === 1}>Previous</button>
                <button className="btn-secondary py-1" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>Next</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
