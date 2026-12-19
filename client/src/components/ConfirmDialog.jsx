/** Replace browser confirm() with an in-app dialog. Escape/backdrop cancel. */
export default function ConfirmDialog({ title, message, confirmLabel = 'Delete', busy, onConfirm, onCancel }) {
  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && !busy && onCancel()}
      role="presentation"
    >
      <div className="modal confirm-modal" role="alertdialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        <p className="muted" style={{ margin: '0 0 20px' }}>{message}</p>
        <div className="actions" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="ghost" onClick={onCancel} disabled={busy}>Cancel</button>
          <button type="button" className="danger-solid" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
