import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

export default function RuleFormModal({ rule, onSave, onClose }) {
  const [department, setDepartment] = useState(rule?.department || '');
  const [groups, setGroups] = useState(rule?.groups || ['']);
  const [saving, setSaving] = useState(false);

  const addGroup = () => setGroups((g) => [...g, '']);
  const removeGroup = (i) => setGroups((g) => g.filter((_, idx) => idx !== i));
  const updateGroup = (i, val) => setGroups((g) => g.map((x, idx) => (idx === i ? val : x)));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({ department, groups: groups.filter(Boolean) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card p-6 max-w-md w-full">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-gray-900">{rule ? 'Edit Rule' : 'New Group Rule'}</h2>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Department</label>
            <input className="input" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. IT, Finance, HR" required />
          </div>

          <div>
            <label className="label">Entra Groups</label>
            <div className="space-y-2">
              {groups.map((g, i) => (
                <div key={i} className="flex gap-2">
                  <input className="input" value={g} onChange={(e) => updateGroup(i, e.target.value)} placeholder="Group display name or ID" />
                  {groups.length > 1 && (
                    <button type="button" onClick={() => removeGroup(i)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
                  )}
                </div>
              ))}
            </div>
            <button type="button" onClick={addGroup} className="mt-2 text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              <Plus size={14} /> Add group
            </button>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Rule'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
