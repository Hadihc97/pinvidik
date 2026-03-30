import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';

const PHONE_REGEX = /^0[67][0-9]{8}$/;

function validate(fields) {
  const errors = {};
  if (!fields.prenom.trim()) errors.prenom = 'Le prénom est requis.';
  if (!fields.nom.trim()) errors.nom = 'Le nom est requis.';
  if (!fields.commune.trim()) errors.commune = 'La commune est requise.';
  if (!fields.telephone.trim()) {
    errors.telephone = 'Le téléphone est requis.';
  } else if (!PHONE_REGEX.test(fields.telephone.trim())) {
    errors.telephone = 'Format invalide (ex: 06XXXXXXXX).';
  }
  if (!fields.email.trim()) {
    errors.email = "L'email est requis.";
  }
  if (!fields.password) {
    errors.password = 'Le mot de passe est requis.';
  } else if (fields.password.length < 8) {
    errors.password = 'Le mot de passe doit contenir au moins 8 caractères.';
  }
  if (!fields.confirmPassword) {
    errors.confirmPassword = 'Veuillez confirmer le mot de passe.';
  } else if (fields.password !== fields.confirmPassword) {
    errors.confirmPassword = 'Les mots de passe ne correspondent pas.';
  }
  return errors;
}

export default function Register() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [fields, setFields] = useState({
    prenom: '',
    nom: '',
    commune: '',
    telephone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(false);

  if (currentUser?.emailVerified) return <Navigate to="/profile" replace />;
  if (currentUser && !currentUser.emailVerified) return <Navigate to="/verify" replace />;

  function handleChange(e) {
    setFields((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setGlobalError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate(fields);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setGlobalError('');

    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        fields.email.trim(),
        fields.password
      );
      await user.getIdToken(true);
      await sendEmailVerification(user);
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        nom: fields.nom.trim(),
        prenom: fields.prenom.trim(),
        commune: fields.commune.trim(),
        telephone: fields.telephone.trim(),
        email: fields.email.trim(),
        role: 'user',
        createdAt: serverTimestamp(),
      });
      navigate('/verify', { replace: true });
    } catch (err) {
      setGlobalError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'bg-white border border-stone rounded-3xl px-4 py-3 w-full focus:outline-none focus:ring-2 focus:ring-carbon';

  return (
    <div className="min-h-screen bg-pinvidik flex items-center justify-center px-6 py-10">
      <div className="max-w-md w-full space-y-8">
        <h1 className="text-3xl font-bold text-carbon text-center">Créer un compte</h1>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <input
              type="text"
              name="prenom"
              placeholder="Prénom"
              value={fields.prenom}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.prenom && <p className="text-red-600 text-sm mt-1">{errors.prenom}</p>}
          </div>

          <div>
            <input
              type="text"
              name="nom"
              placeholder="Nom"
              value={fields.nom}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.nom && <p className="text-red-600 text-sm mt-1">{errors.nom}</p>}
          </div>

          <div>
            <input
              type="text"
              name="commune"
              placeholder="Commune"
              value={fields.commune}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.commune && <p className="text-red-600 text-sm mt-1">{errors.commune}</p>}
          </div>

          <div>
            <input
              type="tel"
              name="telephone"
              placeholder="06XXXXXXXX"
              value={fields.telephone}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.telephone && <p className="text-red-600 text-sm mt-1">{errors.telephone}</p>}
          </div>

          <div>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={fields.email}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email}</p>}
          </div>

          <div>
            <input
              type="password"
              name="password"
              placeholder="Mot de passe (min. 8 caractères)"
              value={fields.password}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password}</p>}
          </div>

          <div>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirmer le mot de passe"
              value={fields.confirmPassword}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.confirmPassword && (
              <p className="text-red-600 text-sm mt-1">{errors.confirmPassword}</p>
            )}
          </div>

          {globalError && <p className="text-red-600 text-sm text-center">{globalError}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-carbon text-pinvidik rounded-3xl py-3 px-6 w-full font-medium hover:opacity-80 transition disabled:opacity-50"
          >
            {loading ? 'Création en cours...' : "S'inscrire"}
          </button>
        </form>

        <p className="text-sm text-carbon/70 text-center">
          Déjà membre ?{' '}
          <Link to="/login" className="underline text-carbon font-medium">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
