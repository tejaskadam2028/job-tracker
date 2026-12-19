import { AuthProvider, useAuth } from './hooks/AuthContext.jsx';
import AuthForm from './components/AuthForm.jsx';
import Tracker from './components/Tracker.jsx';

function Gate() {
  const { user, ready } = useAuth();
  if (!ready) return <p className="loading center">Loading…</p>;
  // Tracker unmounts on logout, so one user's data never lingers for the next.
  return user ? <Tracker /> : <AuthForm />;
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
