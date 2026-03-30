import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';

export default function ForgotPassword() {
  const { currentUser } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  if (currentUser?.emailVerified) return <Navigate to="/profile" replace />;
  if (currentUser && !currentUser.emailVerified) return <Navigate to="/verify" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess(false);

    const trimmed = email.trim();
    if (!trimmed) {
      setError('Veuillez saisir votre email.');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, trimmed);
      setSuccess(true);
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setSuccess(true);
      } else {
        setError(getFirebaseErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'bg-white border border-stone rounded-3xl px-4 py-3 w-full focus:outline-none focus:ring-2 focus:ring-carbon';

  return (
    <div className="min-h-screen bg-pinvidik flex items-center justify-center px-6 py-10">
      <div className="max-w-md w-full space-y-8">
        <h1 className="text-3xl font-bold text-carbon text-center">Mot de passe oublié</h1>

        <p className="text-carbon/70 text-sm text-center">
          Indiquez l&apos;adresse email de votre compte. Si un compte existe, vous recevrez un lien pour
          choisir un nouveau mot de passe.
        </p>

        {success ? (
          <div className="border border-stone rounded-3xl p-6 space-y-4 text-center">
            <p className="text-green-800 text-sm">
              Si un compte est associé à cet email, un message avec un lien de réinitialisation vous a été
              envoyé. Vérifiez votre boîte de réception et le dossier courrier indésirable.
            </p>
            <Link
              to="/login"
              className="inline-block bg-carbon text-pinvidik rounded-3xl py-3 px-6 font-medium hover:opacity-80 transition"
            >
              Retour à la connexion
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className={inputClass}
                autoComplete="email"
              />
            </div>

            {error && <p className="text-red-600 text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="bg-carbon text-pinvidik rounded-3xl py-3 px-6 w-full font-medium hover:opacity-80 transition disabled:opacity-50"
            >
              {loading ? 'Envoi en cours...' : 'Envoyer le lien'}
            </button>
          </form>
        )}

        <p className="text-sm text-carbon/70 text-center">
          <Link to="/login" className="underline text-carbon font-medium">
            Retour à la connexion
          </Link>
        </p>
      </div>
    </div>
  );
}
