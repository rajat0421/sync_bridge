import { Building2, ArrowRight } from 'lucide-react';

export default function TenantSelectorModal({ tenants, onSelect, title = 'Select a tenant to continue' }) {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-white text-2xl font-bold mb-2">
            <span className="bg-blue-500 text-white rounded-lg w-9 h-9 flex items-center justify-center text-base font-black">S</span>
            Sync Bridge
          </div>
          <p className="text-slate-400 text-sm">{title}</p>
        </div>

        <div className="space-y-2">
          {tenants.map((t) => (
            <button
              key={t._id}
              onClick={() => onSelect(t)}
              className="w-full card p-4 flex items-center gap-4 hover:border-blue-400 hover:shadow-md transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
                {t.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{t.name}</p>
                <p className="text-xs text-gray-500 truncate">{t.domain}</p>
              </div>
              <ArrowRight size={16} className="text-gray-300 group-hover:text-blue-500 transition-colors shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
