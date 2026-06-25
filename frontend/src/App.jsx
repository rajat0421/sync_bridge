import { AuthProvider } from './context/AuthContext';
import { CustomerProvider } from './context/CustomerContext';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <AuthProvider>
      <CustomerProvider>
        <AppRoutes />
      </CustomerProvider>
    </AuthProvider>
  );
}
