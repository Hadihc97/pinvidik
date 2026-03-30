import { useEffect, useRef, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { sendEmailVerification, signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';

export default function VerifyEmail() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const intervalRef = useRef(null);

  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.emailVerified) {
      navigate('/profile', { replace: true });
      return;
    }

    intervalRef.current = setInterval(async () => {
      try {
        await currentUser.reload();
        if (auth.currentUser?.emailVerified) {
          clearInterval(intervalRef.current);
          navigate('/profile', { replace: true });
        }
      } catch {
        // silently ignore reload errors
      }
    }, 3000);

    return () => clearInterval(intervalRef.current);
  }, [currentUser, navigate]);

  if (!currentUser) return <Navigate to="/login" replace />;

  async function handleResend() {
    setMessage('');
    setError('');
    try {
      await sendEmailVerification(currentUser);
      setMessage('Email de vérification renvoyé.');
      setResendDisabled(true);
      setCountdown(30);

      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setResendDisabled(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    navigate('/', { replace: true });
  }

  return (
    <div className="min-h-screen bg-pinvidik flex items-center justify-center px-6 py-10">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-3xl font-bold text-carbon">Vérifiez votre email</h1>

        <p className="text-carbon/70">
          Un email de confirmation a été envoyé à{' '}
          <span className="font-medium text-carbon">{currentUser.email}</span>.
          Cliquez sur le lien dans cet email pour activer votre compte.
        </p>

        {message && <p className="text-green-700 text-sm">{message}</p>}
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div className="space-y-3">
          <button
            onClick={handleResend}
            disabled={resendDisabled}
            className="bg-carbon text-pinvidik rounded-3xl py-3 px-6 w-full font-medium hover:opacity-80 transition disabled:opacity-50"
          >
            {resendDisabled
              ? `Renvoyer l'email (${countdown}s)`
              : "Renvoyer l'email"}
          </button>

          <button
            onClick={handleSignOut}
            className="border border-stone text-carbon rounded-3xl py-3 px-6 w-full font-medium hover:bg-stone/30 transition"
          >
            Se déconnecter
          </button>
        </div>
      </div>
    </div>
  );
}
