import { useRef } from 'react';
import { Upload, FileSpreadsheet, X } from 'lucide-react';

export default function UploadBox({ file, onFile, label = 'Drop your Excel file here or click to browse', accept = '.xlsx,.xls' }) {
  const inputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) onFile(dropped);
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => !file && inputRef.current.click()}
      className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer
        ${file ? 'border-blue-300 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => e.target.files[0] && onFile(e.target.files[0])}
      />

      {file ? (
        <div className="flex items-center justify-center gap-3">
          <FileSpreadsheet size={24} className="text-blue-600" />
          <span className="text-sm font-medium text-blue-700">{file.name}</span>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onFile(null); }}
            className="text-gray-400 hover:text-red-500"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 text-gray-400">
          <Upload size={28} />
          <p className="text-sm">{label}</p>
          <p className="text-xs">Supports .xlsx and .xls</p>
        </div>
      )}
    </div>
  );
}
