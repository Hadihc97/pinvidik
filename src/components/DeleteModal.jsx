export default function DeleteModal({ loading, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-carbon/40" onClick={onCancel} />
      <div className="relative bg-pinvidik border border-stone rounded-3xl p-6 max-w-sm w-full space-y-4">
        <h2 className="text-xl font-bold text-carbon">Supprimer mon compte</h2>
        <p className="text-carbon/70 text-sm">
          Cette action est irréversible. Toutes vos données seront définitivement supprimées.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 border border-stone text-carbon rounded-3xl py-3 px-4 font-medium hover:bg-stone/30 transition disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 bg-red-600 text-white rounded-3xl py-3 px-4 font-medium hover:opacity-80 transition disabled:opacity-50"
          >
            {loading ? 'Suppression...' : 'Confirmer la suppression'}
          </button>
        </div>
      </div>
    </div>
  );
}
