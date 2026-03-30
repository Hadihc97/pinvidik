import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';

function loginErrorMessage(err) {
  const code = err?.code || '';
  if (
    code === 'auth/user-not-found' ||
    code === 'auth/wrong-password' ||
    code === 'auth/invalid-credential'
  ) {
    return 'Email ou mot de passe incorrect.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Trop de tentatives. Veuillez réessayer plus tard.';
  }
  return getFirebaseErrorMessage(err);
}

export default function Login() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (currentUser?.emailVerified) return <Navigate to="/profile" replace />;
  if (currentUser && !currentUser.emailVerified) return <Navigate to="/verify" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!user.emailVerified) {
        navigate('/verify', { replace: true });
      } else {
        navigate('/profile', { replace: true });
      }
    } catch (err) {
      setError(loginErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'bg-white border border-stone rounded-3xl px-4 py-3 w-full focus:outline-none focus:ring-2 focus:ring-carbon';

  return (
    <div className="min-h-screen bg-pinvidik flex items-center justify-center px-6 py-10">
      <div className="max-w-md w-full space-y-8">
        <h1 className="text-3xl font-bold text-carbon text-center">Se connecter</h1>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              className={inputClass}
            />
          </div>

          <div>
            <input
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              className={inputClass}
            />
            <div className="mt-2 text-right">
              <Link
                to="/forgot-password"
                className="text-sm text-carbon underline font-medium"
              >
                Mot de passe oublié ?
              </Link>
            </div>
          </div>

          {error && <p className="text-red-600 text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-carbon text-pinvidik rounded-3xl py-3 px-6 w-full font-medium hover:opacity-80 transition disabled:opacity-50"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p className="text-sm text-carbon/70 text-center">
          Pas encore membre ?{' '}
          <Link to="/register" className="underline text-carbon font-medium">
            S&apos;inscrire
          </Link>
        </p>
      </div>
    </div>
  );
}
