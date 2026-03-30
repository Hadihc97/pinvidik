import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiresVerified = false }) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (requiresVerified && !currentUser.emailVerified) {
    return <Navigate to="/verify" replace />;
  }

  return children;
}
