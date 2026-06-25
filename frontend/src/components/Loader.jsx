export default function Loader({ fullScreen = false }) {
  const spinner = (
    <div className="flex items-center justify-center gap-2 text-blue-600">
      <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
      </svg>
      <span className="text-sm text-gray-500">Loading…</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        {spinner}
      </div>
    );
  }

  return <div className="py-12">{spinner}</div>;
}
