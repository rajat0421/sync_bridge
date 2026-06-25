import { useEffect, useState } from 'react';
import { Users, RefreshCw, UserPlus, ArrowLeftRight, UserMinus } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import dashboardService from '../services/dashboard.service';
import StatTile from '../components/StatTile';
import Loader from '../components/Loader';
import { fmtDate } from '../utils/formatters';

export default function Dashboard() {
  const { selected } = useCustomer();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    dashboardService.getStats(selected._id)
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selected]);

  if (!selected) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-gray-400 text-lg">No customer selected</p>
        <p className="text-gray-400 text-sm mt-1">Choose or create a customer from the sidebar</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">{selected.name}</h1>
        <p className="text-sm text-gray-500 mt-0.5">{selected.domain}</p>
      </div>

      {loading ? <Loader /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <StatTile label="Active Employees" value={stats?.employees ?? '—'} icon={Users} color="blue" />
          <StatTile label="Last Sync" value={fmtDate(stats?.lastSync)} icon={RefreshCw} color="purple"
            sub={stats?.lastSync ? 'Most recent run' : 'Never synced'} />
          <StatTile label="Joiners" value={stats?.joiners ?? 0} icon={UserPlus} color="green" sub="Last sync" />
          <StatTile label="Movers" value={stats?.movers ?? 0} icon={ArrowLeftRight} color="yellow" sub="Last sync" />
          <StatTile label="Leavers" value={stats?.leavers ?? 0} icon={UserMinus} color="red" sub="Last sync" />
        </div>
      )}
    </div>
  );
}
