import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title = 'Confirm action',
  message = 'Are you sure you want to continue? This action cannot be undone.',
  confirmText = 'Delete',
  cancelText = 'Cancel',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, loading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      onClick={() => {
        if (!loading) onCancel();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="modal-card sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body" style={{ paddingTop: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="confirm-icon">
              <AlertTriangle size={22} />
            </div>
            <button
              type="button"
              className="btn-icon"
              onClick={onCancel}
              disabled={loading}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>
          <h3 id="confirm-modal-title" className="modal-title" style={{ marginBottom: 8 }}>
            {title}
          </h3>
          <p className="text-secondary text-sm">{message}</p>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? <span className="spinner white" /> : null}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
