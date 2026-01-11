import Modal from './Modal';

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, wordText }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Word">
      <div className="space-y-4">
        <p className="text-gray-600">
          Are you sure you want to delete <span className="font-semibold text-gray-900">"{wordText}"</span>? 
          This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium 
                       hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 
                       focus:ring-offset-2 transition-colors"
          >
            Delete
          </button>
          <button onClick={onClose} className="btn-secondary flex-1">
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
}
