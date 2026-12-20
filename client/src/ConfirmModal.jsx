function ConfirmModal({ title, message, confirmLabel = 'Confirm', error, onConfirm, onCancel }) {
  return (
    <div className="backdrop" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <p className="muted">{message}</p>
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button className="btn btn-light" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;