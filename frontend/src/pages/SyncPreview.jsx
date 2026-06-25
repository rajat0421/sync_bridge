import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import syncService from '../services/sync.service';
import UploadBox from '../components/UploadBox';
import SyncSummaryCard from '../components/SyncSummaryCard';
import ConfirmSyncModal from '../components/ConfirmSyncModal';
import toast from 'react-hot-toast';

export default function SyncPreview() {
  const { selected } = useCustomer();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState(null);

  const handlePreview = async () => {
    if (!file || !selected) return;
    setLoading(true);
    setPreview(null);
    setSyncResult(null);
    try {
      const data = await syncService.preview(selected._id, file);
      setPreview(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Preview failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRunSync = async () => {
    setSyncing(true);
    try {
      const result = await syncService.run(selected._id, file);
      setSyncResult(result);
      setShowConfirm(false);
      setPreview(null);
      setFile(null);
      toast.success(`Sync complete — J:${result.summary.joiners} M:${result.summary.movers} L:${result.summary.leavers}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sync failed');
      setShowConfirm(false);
    } finally {
      setSyncing(false);
    }
  };

  if (!selected) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-gray-400">Select a customer first.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Sync Preview</h1>
        <p className="text-sm text-gray-500 mt-0.5">Upload the latest HR export to see what would change for <span className="font-medium">{selected.name}</span></p>
      </div>

      <div className="card p-5 mb-5 space-y-4">
        <UploadBox file={file} onFile={(f) => { setFile(f); setPreview(null); setSyncResult(null); }} />
        <div className="flex justify-end">
          <button className="btn-primary" onClick={handlePreview} disabled={!file || loading}>
            {loading ? 'Calculating…' : <><RefreshCw size={14} /> Run Preview</>}
          </button>
        </div>
      </div>

      {preview && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-medium text-gray-900">Preview Results</h2>
              <p className="text-sm text-gray-500">
                {preview.joiners.length + preview.movers.length + preview.leavers.length === 0
                  ? 'No changes detected — employees are up to date.'
                  : `${preview.joiners.length} joiners · ${preview.movers.length} movers · ${preview.leavers.length} leavers`}
              </p>
            </div>
            {(preview.joiners.length + preview.movers.length + preview.leavers.length) > 0 && (
              <button className="btn-primary" onClick={() => setShowConfirm(true)}>
                Apply to Entra →
              </button>
            )}
          </div>
          <SyncSummaryCard joiners={preview.joiners} movers={preview.movers} leavers={preview.leavers} />
        </div>
      )}

      {syncResult && (
        <div className="card p-5 bg-green-50 border-green-200">
          <p className="font-medium text-green-900 mb-1">Sync completed</p>
          <p className="text-sm text-green-800">
            {syncResult.summary.joiners} joined · {syncResult.summary.movers} moved · {syncResult.summary.leavers} left
            {syncResult.summary.errors > 0 && <span className="text-red-600 ml-2">· {syncResult.summary.errors} errors (see Audit Logs)</span>}
          </p>
        </div>
      )}

      {showConfirm && (
        <ConfirmSyncModal
          summary={preview}
          onConfirm={handleRunSync}
          onCancel={() => setShowConfirm(false)}
          loading={syncing}
        />
      )}
    </div>
  );
}
