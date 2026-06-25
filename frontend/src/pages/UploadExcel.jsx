import { useEffect, useState } from 'react';
import { ArrowRight, Save, CheckCircle, Download } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import mappingService from '../services/mapping.service';
import UploadBox from '../components/UploadBox';
import Loader from '../components/Loader';
import { ENTRA_FIELDS } from '../utils/constants';
import toast from 'react-hot-toast';

// Step 1 — pick file, detect columns
// Step 2 — map columns to Entra fields + mark correlation key
// Step 3 — saved confirmation

export default function UploadExcel() {
  const { selected } = useCustomer();
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [columns, setColumns] = useState([]);
  const [mappings, setMappings] = useState([]);  // [{ excelColumn, entraField, isCorrelationKey }]
  const [savedMapping, setSavedMapping] = useState(null);
  const [detecting, setDetecting] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load existing mapping
  useEffect(() => {
    if (!selected) return;
    mappingService.get(selected._id)
      .then(setSavedMapping)
      .catch(() => setSavedMapping(null));
  }, [selected]);

  const handleDetect = async () => {
    if (!file) return;
    setDetecting(true);
    try {
      const data = await mappingService.detect(file);
      setColumns(data.columns);
      // Pre-fill with saved mappings if available
      const initial = data.columns.map((col) => {
        const existing = savedMapping?.mappings?.find((m) => m.excelColumn === col);
        return { excelColumn: col, entraField: existing?.entraField || '', isCorrelationKey: existing?.isCorrelationKey || false };
      });
      setMappings(initial);
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to read file');
    } finally {
      setDetecting(false);
    }
  };

  const setEntraField = (colIndex, value) =>
    setMappings((m) => m.map((row, i) => (i === colIndex ? { ...row, entraField: value } : row)));

  const setCorrelationKey = (colIndex) =>
    setMappings((m) => m.map((row, i) => ({ ...row, isCorrelationKey: i === colIndex })));

  const handleSave = async () => {
    if (!selected) return;
    const filled = mappings.filter((m) => m.entraField);
    if (!filled.some((m) => m.isCorrelationKey)) {
      return toast.error('Mark at least one field as the Correlation Key');
    }
    setSaving(true);
    try {
      await mappingService.save(selected._id, filled);
      setSavedMapping({ mappings: filled });
      setStep(3);
      toast.success('Column mapping saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save mapping');
    } finally {
      setSaving(false);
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
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Upload Excel & Map Columns</h1>
        <p className="text-sm text-gray-500 mt-0.5">Upload the HR export for <span className="font-medium">{selected.name}</span> and map columns to Entra attributes</p>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center gap-3 mb-6 text-sm">
        {['Upload file', 'Map columns', 'Done'].map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
              ${step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {step > i + 1 ? '✓' : i + 1}
            </span>
            <span className={step === i + 1 ? 'font-medium text-gray-900' : 'text-gray-400'}>{s}</span>
            {i < 2 && <ArrowRight size={14} className="text-gray-300" />}
          </div>
        ))}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Need a sample file? Download our template with 10 dummy employees.</p>
            <a
              href="/api/employees/sample"
              download="sync-bridge-sample.xlsx"
              className="btn-secondary shrink-0"
            >
              <Download size={14} /> Download Sample
            </a>
          </div>
          <hr className="border-gray-100" />
          {savedMapping && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
              <CheckCircle size={14} />
              Existing mapping found — uploading a new file will let you review and update the mapping.
            </div>
          )}
          <UploadBox file={file} onFile={setFile} />
          <div className="flex justify-end">
            <button className="btn-primary" onClick={handleDetect} disabled={!file || detecting}>
              {detecting ? 'Detecting columns…' : <>Detect Columns <ArrowRight size={14} /></>}
            </button>
          </div>
        </div>
      )}

      {/* Step 2 — column mapper */}
      {step === 2 && (
        <div className="card p-5">
          <div className="mb-4">
            <p className="font-medium text-gray-900">Map Excel columns → Entra attributes</p>
            <p className="text-sm text-gray-500 mt-1">Found <strong>{columns.length}</strong> columns. Map the ones you want to sync. Set one as the <strong>Correlation Key</strong> (used to match Excel rows to Entra users — usually UPN or Employee ID).</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left">
                  <th className="pb-2 font-medium text-gray-500 pr-4">Excel Column</th>
                  <th className="pb-2 font-medium text-gray-500 pr-4">Maps to Entra field</th>
                  <th className="pb-2 font-medium text-gray-500 text-center">Correlation Key</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {mappings.map((row, i) => (
                  <tr key={i}>
                    <td className="py-2.5 pr-4 font-mono text-gray-700 text-xs">{row.excelColumn}</td>
                    <td className="py-2.5 pr-4">
                      <select
                        className="input text-xs py-1.5"
                        value={row.entraField}
                        onChange={(e) => setEntraField(i, e.target.value)}
                      >
                        <option value="">— skip this column —</option>
                        {ENTRA_FIELDS.map((f) => (
                          <option key={f.value} value={f.value}>{f.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 text-center">
                      {row.entraField && (
                        <input
                          type="radio"
                          name="correlationKey"
                          checked={row.isCorrelationKey}
                          onChange={() => setCorrelationKey(i)}
                          className="accent-blue-600"
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-3 mt-5">
            <button className="btn-secondary" onClick={() => setStep(1)}>Back</button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : <><Save size={14} /> Save Mapping</>}
            </button>
          </div>
        </div>
      )}

      {/* Step 3 — done */}
      {step === 3 && (
        <div className="card p-8 text-center">
          <CheckCircle size={40} className="text-green-500 mx-auto mb-3" />
          <h2 className="font-semibold text-gray-900 text-lg mb-1">Mapping saved!</h2>
          <p className="text-sm text-gray-500 mb-5">Your column mapping is stored for <span className="font-medium">{selected.name}</span>. Now run a Sync Preview to see what would change.</p>
          <div className="flex gap-3 justify-center">
            <button className="btn-secondary" onClick={() => { setStep(1); setFile(null); }}>Upload Another File</button>
            <a href="/sync/preview" className="btn-primary">Go to Sync Preview</a>
          </div>
        </div>
      )}
    </div>
  );
}
