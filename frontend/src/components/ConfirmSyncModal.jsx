import { AlertTriangle } from 'lucide-react';

export default function ConfirmSyncModal({ summary, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card p-6 max-w-md w-full">
        <div className="flex items-start gap-3 mb-4">
          <div className="p-2 bg-yellow-50 rounded-lg text-yellow-600 mt-0.5">
            <AlertTriangle size={18} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Confirm Sync</h2>
            <p className="text-sm text-gray-500 mt-1">This will make real changes in Microsoft Entra ID.</p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 mb-5 grid grid-cols-3 gap-3 text-center text-sm">
          <div>
            <p className="font-bold text-green-600 text-lg">{summary?.joiners ?? 0}</p>
            <p className="text-gray-500">Joiners</p>
          </div>
          <div>
            <p className="font-bold text-blue-600 text-lg">{summary?.movers ?? 0}</p>
            <p className="text-gray-500">Movers</p>
          </div>
          <div>
            <p className="font-bold text-red-600 text-lg">{summary?.leavers ?? 0}</p>
            <p className="text-gray-500">Leavers</p>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
          <button type="button" className="btn-primary" onClick={onConfirm} disabled={loading}>
            {loading ? 'Syncing…' : 'Run Sync'}
          </button>
        </div>
      </div>
    </div>
  );
}
