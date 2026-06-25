import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Shield } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import ruleService from '../services/rule.service';
import RuleFormModal from '../components/RuleFormModal';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

export default function GroupRules() {
  const { selected } = useCustomer();
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null); // null | 'new' | rule object

  const load = async () => {
    if (!selected) return;
    setLoading(true);
    try { setRules(await ruleService.getAll(selected._id)); } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [selected]);

  const handleSave = async (form) => {
    try {
      if (modal && typeof modal === 'object') {
        await ruleService.update(modal._id, { ...form, customerId: selected._id });
        toast.success('Rule updated');
      } else {
        await ruleService.create({ ...form, customerId: selected._id });
        toast.success('Rule created');
      }
      await load();
      setModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save rule');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this rule?')) return;
    try {
      await ruleService.remove(id);
      toast.success('Rule deleted');
      await load();
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (!selected) return <div className="py-24 text-center text-gray-400">Select a customer first.</div>;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Group Rules</h1>
          <p className="text-sm text-gray-500 mt-0.5">Map departments to Entra groups for <span className="font-medium">{selected.name}</span></p>
        </div>
        <button className="btn-primary" onClick={() => setModal('new')}>
          <Plus size={16} /> Add Rule
        </button>
      </div>

      {loading ? <Loader /> : rules.length === 0 ? (
        <div className="card p-12 text-center text-gray-400">
          <Shield size={32} className="mx-auto mb-3 opacity-40" />
          <p>No rules yet. Add a department → group mapping to get started.</p>
        </div>
      ) : (
        <div className="card divide-y divide-gray-100">
          {rules.map((rule) => (
            <div key={rule._id} className="px-5 py-4 flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-gray-900">{rule.department}</p>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {rule.groups.map((g, i) => (
                    <span key={i} className="badge-blue font-mono text-xs">{g}</span>
                  ))}
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => setModal(rule)} className="btn-ghost p-2"><Pencil size={14} /></button>
                <button onClick={() => handleDelete(rule._id)} className="btn-ghost p-2 text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <RuleFormModal
          rule={typeof modal === 'object' ? modal : null}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
