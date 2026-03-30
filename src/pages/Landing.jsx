import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { currentUser } = useAuth();

  if (currentUser?.emailVerified) {
    return <Navigate to="/profile" replace />;
  }
  if (currentUser && !currentUser.emailVerified) {
    return <Navigate to="/verify" replace />;
  }

  return (
    <div className="min-h-screen bg-pinvidik flex items-center justify-center px-6 py-10">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-carbon">Pinvidik</h1>
          <p className="text-lg font-medium text-carbon">
            Une banque de confiance territoriale.
          </p>
          <p className="text-carbon/70">
            Un annuaire local et vérifié des membres du territoire
            Bretagne&nbsp;/&nbsp;Côte de Granit Rose. Simple, sécurisé,
            conforme au RGPD.
          </p>
        </div>

        <div className="space-y-4">
          <Link
            to="/register"
            className="block bg-carbon text-pinvidik rounded-3xl py-3 px-6 w-full font-medium hover:opacity-80 transition text-center"
          >
            Rejoindre
          </Link>
          <p className="text-sm text-carbon/70">
            Déjà membre ?{' '}
            <Link to="/login" className="underline text-carbon font-medium">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
