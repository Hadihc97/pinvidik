import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { doc, getDoc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import DeleteModal from '../components/DeleteModal';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';
import { withFirestoreRetry } from '../utils/firestoreRetry';

const PHONE_REGEX = /^0[67][0-9]{8}$/;

function formatDate(timestamp) {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function Profile() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [userData, setUserData] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [editing, setEditing] = useState(false);
  const [editFields, setEditFields] = useState({ prenom: '', nom: '', commune: '', telephone: '' });
  const [editErrors, setEditErrors] = useState({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchProfile = useCallback(async () => {
    if (!currentUser) return;
    setFetchLoading(true);
    setFetchError('');
    try {
      await currentUser.getIdToken(true);
      const userRef = doc(db, 'users', currentUser.uid);
      const snap = await withFirestoreRetry(() => getDoc(userRef));
      if (snap.exists()) {
        setUserData(snap.data());
      } else {
        setFetchError(
          'Aucune fiche membre pour ce compte. Si vous venez de vous inscrire, réessayez dans quelques secondes, ou contactez le support.'
        );
      }
    } catch (err) {
      setFetchError(getFirebaseErrorMessage(err));
    } finally {
      setFetchLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  function startEdit() {
    setEditFields({
      prenom: userData.prenom || '',
      nom: userData.nom || '',
      commune: userData.commune || '',
      telephone: userData.telephone || '',
    });
    setEditErrors({});
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
    setEditErrors({});
  }

  function handleEditChange(e) {
    setEditFields((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setEditErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  }

  function validateEdit() {
    const errors = {};
    if (!editFields.prenom.trim()) errors.prenom = 'Le prénom est requis.';
    if (!editFields.nom.trim()) errors.nom = 'Le nom est requis.';
    if (!editFields.commune.trim()) errors.commune = 'La commune est requise.';
    if (!editFields.telephone.trim()) {
      errors.telephone = 'Le téléphone est requis.';
    } else if (!PHONE_REGEX.test(editFields.telephone.trim())) {
      errors.telephone = 'Format invalide (ex: 06XXXXXXXX).';
    }
    return errors;
  }

  async function handleSave(e) {
    e.preventDefault();
    const errors = validateEdit();
    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    setSaveLoading(true);
    try {
      const updates = {
        prenom: editFields.prenom.trim(),
        nom: editFields.nom.trim(),
        commune: editFields.commune.trim(),
        telephone: editFields.telephone.trim(),
      };
      await updateDoc(doc(db, 'users', currentUser.uid), updates);
      setUserData((prev) => ({ ...prev, ...updates }));
      setEditing(false);
      setSuccessMsg('Profil mis à jour.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setEditErrors({ _global: getFirebaseErrorMessage(err) });
    } finally {
      setSaveLoading(false);
    }
  }

  async function handleDelete() {
    setDeleteLoading(true);
    setDeleteError('');
    const backup = userData ? { ...userData } : null;
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid));
      await currentUser.delete();
      navigate('/', { replace: true });
    } catch (err) {
      if (err.code === 'auth/requires-recent-login' && backup && currentUser) {
        try {
          await setDoc(doc(db, 'users', currentUser.uid), {
            uid: currentUser.uid,
            nom: backup.nom ?? '',
            prenom: backup.prenom ?? '',
            commune: backup.commune ?? '',
            telephone: backup.telephone ?? '',
            email: backup.email ?? currentUser.email ?? '',
            role: backup.role ?? 'user',
            ...(backup.createdAt != null ? { createdAt: backup.createdAt } : {}),
          });
        } catch {
          /* ignore restore failure */
        }
        setDeleteError(
          'Pour des raisons de sécurité, veuillez vous reconnecter avant de supprimer votre compte.'
        );
      } else {
        setDeleteError(getFirebaseErrorMessage(err));
      }
    } finally {
      setDeleteLoading(false);
      setShowDeleteModal(false);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    navigate('/', { replace: true });
  }

  const inputClass =
    'bg-white border border-stone rounded-3xl px-4 py-3 w-full focus:outline-none focus:ring-2 focus:ring-carbon';

  if (fetchLoading) {
    return (
      <div className="min-h-screen bg-pinvidik flex items-center justify-center">
        <p className="text-carbon">Chargement du profil...</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="min-h-screen bg-pinvidik flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center space-y-4">
          <p className="text-red-600">{fetchError}</p>
          <button
            onClick={fetchProfile}
            className="bg-carbon text-pinvidik rounded-3xl py-3 px-6 font-medium hover:opacity-80 transition"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pinvidik flex items-center justify-center px-6 py-10">
      <div className="max-w-md w-full space-y-6">
        <h1 className="text-3xl font-bold text-carbon text-center">Mon profil</h1>

        {successMsg && (
          <p className="text-green-700 text-sm text-center">{successMsg}</p>
        )}
        {deleteError && (
          <p className="text-red-600 text-sm text-center">{deleteError}</p>
        )}

        {!editing ? (
          <div className="border border-stone rounded-3xl p-6 space-y-4">
            <Field label="Prénom" value={userData.prenom} />
            <Field label="Nom" value={userData.nom} />
            <Field label="Commune" value={userData.commune} />
            <Field label="Téléphone" value={userData.telephone} />
            <Field label="Email" value={userData.email} />
            <Field label="Membre depuis" value={formatDate(userData.createdAt)} />

            <div className="pt-2 space-y-3">
              <button
                onClick={startEdit}
                className="bg-carbon text-pinvidik rounded-3xl py-3 px-6 w-full font-medium hover:opacity-80 transition"
              >
                Modifier mes informations
              </button>
              <button
                onClick={handleSignOut}
                className="border border-stone text-carbon rounded-3xl py-3 px-6 w-full font-medium hover:bg-stone/30 transition"
              >
                Se déconnecter
              </button>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="text-red-600 text-sm w-full text-center hover:underline"
              >
                Supprimer mon compte
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="border border-stone rounded-3xl p-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-carbon/70 mb-1 block">Prénom</label>
              <input
                type="text"
                name="prenom"
                value={editFields.prenom}
                onChange={handleEditChange}
                className={inputClass}
              />
              {editErrors.prenom && <p className="text-red-600 text-sm mt-1">{editErrors.prenom}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-carbon/70 mb-1 block">Nom</label>
              <input
                type="text"
                name="nom"
                value={editFields.nom}
                onChange={handleEditChange}
                className={inputClass}
              />
              {editErrors.nom && <p className="text-red-600 text-sm mt-1">{editErrors.nom}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-carbon/70 mb-1 block">Commune</label>
              <input
                type="text"
                name="commune"
                value={editFields.commune}
                onChange={handleEditChange}
                className={inputClass}
              />
              {editErrors.commune && <p className="text-red-600 text-sm mt-1">{editErrors.commune}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-carbon/70 mb-1 block">Téléphone</label>
              <input
                type="tel"
                name="telephone"
                value={editFields.telephone}
                onChange={handleEditChange}
                className={inputClass}
              />
              {editErrors.telephone && <p className="text-red-600 text-sm mt-1">{editErrors.telephone}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-carbon/70 mb-1 block">Email</label>
              <input
                type="email"
                value={userData.email}
                disabled
                className="bg-stone/30 border border-stone rounded-3xl px-4 py-3 w-full text-carbon/50 cursor-not-allowed"
              />
            </div>

            {editErrors._global && (
              <p className="text-red-600 text-sm text-center">{editErrors._global}</p>
            )}

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saveLoading}
                className="flex-1 border border-stone text-carbon rounded-3xl py-3 px-4 font-medium hover:bg-stone/30 transition disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={saveLoading}
                className="flex-1 bg-carbon text-pinvidik rounded-3xl py-3 px-4 font-medium hover:opacity-80 transition disabled:opacity-50"
              >
                {saveLoading ? 'En cours...' : 'Enregistrer'}
              </button>
            </div>
          </form>
        )}
      </div>

      {showDeleteModal && (
        <DeleteModal
          loading={deleteLoading}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-sm text-carbon/50">{label}</p>
      <p className="text-carbon font-medium">{value || '—'}</p>
    </div>
  );
}
