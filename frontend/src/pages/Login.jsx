import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCustomer } from '../context/CustomerContext';
import TenantSelectorModal from '../components/TenantSelectorModal';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const { select } = useCustomer();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [tenantPicker, setTenantPicker] = useState(null); // array of tenants to pick from

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { tenants } = await login(form.email, form.password);

      if (tenants.length === 0) {
        toast('Your account is not linked to any tenant yet. Contact your administrator.', { icon: 'ℹ️' });
        return;
      }

      if (tenants.length === 1) {
        select(tenants[0]);
        navigate('/dashboard');
      } else {
        setTenantPicker(tenants);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleTenantSelect = (tenant) => {
    select(tenant);
    navigate('/dashboard');
  };

  if (tenantPicker) {
    return (
      <TenantSelectorModal
        tenants={tenantPicker}
        onSelect={handleTenantSelect}
        title="You have access to multiple tenants. Where do you want to go?"
      />
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-1">Sign in</h1>
      <p className="text-sm text-gray-500 mb-6">Welcome back to Sync Bridge</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email address</label>
          <input type="email" className="input" placeholder="you@company.com"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div>
          <label className="label">Password</label>
          <input type="password" className="input" placeholder="••••••••"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </div>
        <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="text-sm text-center text-gray-500 mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-blue-600 hover:underline font-medium">Register</Link>
      </p>
    </div>
  );
}
