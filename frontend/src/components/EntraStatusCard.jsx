import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { fmtRelative } from '../utils/formatters';

export default function EntraStatusCard({ status }) {
  if (!status) return null;

  const Icon = status.lastTestStatus === 'success' ? CheckCircle
    : status.lastTestStatus === 'failed' ? XCircle : Clock;

  const color = status.lastTestStatus === 'success' ? 'text-green-600'
    : status.lastTestStatus === 'failed' ? 'text-red-600' : 'text-gray-400';

  return (
    <div className="flex items-center gap-3 text-sm">
      <Icon size={16} className={color} />
      <span className="text-gray-600">
        {status.lastTestStatus === 'success' ? 'Connected' : status.lastTestStatus === 'failed' ? 'Connection failed' : 'Not tested'}
        {status.lastTestedAt && ` — ${fmtRelative(status.lastTestedAt)}`}
      </span>
    </div>
  );
}
