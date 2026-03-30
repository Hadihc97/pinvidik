/**
 * Maps Firebase Auth / Firestore errors to French messages for the UI.
 */
export function getFirebaseErrorMessage(err) {
  const code = err?.code || '';

  const map = {
    'auth/email-already-in-use': 'Cet email est déjà utilisé.',
    'auth/weak-password': 'Le mot de passe est trop faible (minimum 8 caractères).',
    'auth/invalid-email': "L'adresse email est invalide.",
    'auth/operation-not-allowed':
      "L'inscription par email n'est pas activée. Dans la console Firebase : Authentication → Méthodes de connexion → E-mail/mot de passe.",
    'auth/configuration-not-found':
      "Authentication n'est pas activé pour ce projet Firebase. Ouvrez la console Firebase → Authentication → « Démarrer », puis activez la méthode E-mail/mot de passe.",
    'auth/invalid-api-key':
      'Clé API Firebase invalide. Vérifiez le fichier .env (copie depuis Paramètres du projet → Vos applications) et redémarrez le serveur de dev.',
    'auth/network-request-failed': 'Problème de réseau. Vérifiez votre connexion internet.',
    'auth/too-many-requests':
      'Trop de demandes. Attendez quelques minutes avant de réessayer ou demandez un nouveau lien plus tard.',
    'permission-denied':
      'Accès refusé à la base de données. Déployez les règles Firestore (firebase deploy --only firestore:rules) ou vérifiez la console Firebase.',
    unavailable:
      'Firestore ne répond pas (souvent temporaire). Vérifiez que la base Firestore est créée dans la console Firebase, que les règles sont déployées, puis réessayez. Désactivez VPN / bloqueur de pub si besoin.',
    'deadline-exceeded':
      'La requête a expiré. Vérifiez votre connexion internet et réessayez.',
    aborted:
      'La requête a été interrompue. Réessayez.',
    'failed-precondition':
      'La base Firestore est peut-être absente ou mal configurée. Créez une base Firestore dans la console Firebase.',
  };

  if (map[code]) return map[code];

  if (import.meta.env.DEV && err?.message) {
    console.error('[Firebase]', code, err.message);
  }

  return 'Une erreur est survenue. Veuillez réessayer.';
}
