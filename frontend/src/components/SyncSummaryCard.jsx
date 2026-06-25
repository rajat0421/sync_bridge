import { UserPlus, ArrowLeftRight, UserMinus } from 'lucide-react';

export default function SyncSummaryCard({ joiners = [], movers = [], leavers = [] }) {
  const Section = ({ icon: Icon, title, items, color }) => (
    <div>
      <div className={`flex items-center gap-2 mb-3 font-medium text-sm ${color}`}>
        <Icon size={16} />
        {title} ({items.length})
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-gray-400">None</p>
      ) : (
        <ul className="space-y-1">
          {items.slice(0, 10).map((emp, i) => (
            <li key={i} className="text-xs text-gray-700 flex items-center gap-2">
              <span className="font-medium">{emp.displayName || emp._correlationKey}</span>
              {emp._changedFields && (
                <span className="text-gray-400">— {emp._changedFields.join(', ')}</span>
              )}
            </li>
          ))}
          {items.length > 10 && <li className="text-xs text-gray-400">+{items.length - 10} more</li>}
        </ul>
      )}
    </div>
  );

  return (
    <div className="card p-5 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100 gap-4 md:gap-0">
      <div className="md:pr-5">
        <Section icon={UserPlus} title="Joiners" items={joiners} color="text-green-600" />
      </div>
      <div className="md:px-5 pt-4 md:pt-0">
        <Section icon={ArrowLeftRight} title="Movers" items={movers} color="text-blue-600" />
      </div>
      <div className="md:pl-5 pt-4 md:pt-0">
        <Section icon={UserMinus} title="Leavers" items={leavers} color="text-red-600" />
      </div>
    </div>
  );
}
