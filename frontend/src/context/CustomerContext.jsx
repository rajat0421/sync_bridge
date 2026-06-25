import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CustomerContext = createContext(null);

export function CustomerProvider({ children }) {
  const { tenants } = useAuth();
  const [selected, setSelected] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sb_customer')); } catch { return null; }
  });

  // When tenants list changes (e.g. after login), validate saved selection
  useEffect(() => {
    if (!tenants.length) return;
    if (selected && tenants.find(t => t._id === selected._id)) return; // still valid
    // Auto-select first tenant if saved one is gone or nothing selected
    setSelected(tenants[0] || null);
    if (tenants[0]) localStorage.setItem('sb_customer', JSON.stringify(tenants[0]));
  }, [tenants]);

  const select = (tenant) => {
    setSelected(tenant);
    localStorage.setItem('sb_customer', JSON.stringify(tenant));
  };

  return (
    <CustomerContext.Provider value={{ tenants, selected, select }}>
      {children}
    </CustomerContext.Provider>
  );
}

export const useCustomer = () => useContext(CustomerContext);
