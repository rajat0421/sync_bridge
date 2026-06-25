export default function EmployeeTable({ employees = [] }) {
  if (employees.length === 0) {
    return <p className="text-center text-gray-400 py-12">No employees found.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 text-left">
            <th className="pb-3 pr-4 font-medium text-gray-500">Name</th>
            <th className="pb-3 pr-4 font-medium text-gray-500">Email</th>
            <th className="pb-3 pr-4 font-medium text-gray-500">Department</th>
            <th className="pb-3 pr-4 font-medium text-gray-500">Job Title</th>
            <th className="pb-3 font-medium text-gray-500">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {employees.map((emp) => (
            <tr key={emp._id} className="hover:bg-gray-50">
              <td className="py-3 pr-4 font-medium text-gray-900">{emp.displayName || '—'}</td>
              <td className="py-3 pr-4 text-gray-600">{emp.email || '—'}</td>
              <td className="py-3 pr-4 text-gray-600">{emp.department || '—'}</td>
              <td className="py-3 pr-4 text-gray-600">{emp.jobTitle || '—'}</td>
              <td className="py-3">
                <span className={emp.status === 'active' ? 'badge-green' : 'badge-gray'}>
                  {emp.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
