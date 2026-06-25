import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import employeeService from '../services/employee.service';
import EmployeeTable from '../components/EmployeeTable';
import Loader from '../components/Loader';

export default function Employees() {
  const { selected } = useCustomer();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    employeeService.getAll(selected._id)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selected]);

  if (!selected) return <div className="py-24 text-center text-gray-400">Select a customer first.</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Employees</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            <span className="font-medium">{selected.name}</span>
            {data && <span className="ml-1">· {data.total} total</span>}
          </p>
        </div>
      </div>

      {loading ? <Loader /> : (
        <div className="card p-5">
          {!data?.employees?.length ? (
            <div className="text-center py-12 text-gray-400">
              <Users size={32} className="mx-auto mb-3 opacity-40" />
              <p>No employees yet. Upload an Excel file and run a sync.</p>
            </div>
          ) : (
            <EmployeeTable employees={data.employees} />
          )}
        </div>
      )}
    </div>
  );
}
