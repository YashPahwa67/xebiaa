import { Modal } from './Modal';

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}) {
  const buttonVariant = variant === 'danger' ? 'danger' : variant === 'warning' ? 'warning' : 'primary';

  return (
    <Modal open={open} onClose={onCancel} title={title} size="md">
      <p className="confirm-message">{message}</p>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn btn-${buttonVariant}`}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? <span className="btn-spinner" /> : null}
          {loading ? 'Processing' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
