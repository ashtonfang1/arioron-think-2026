import { useDialog } from './useDialog';

interface Props {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** One clear warning before a move that cannot be taken back. */
export default function ConfirmDialog({ title, body, confirmLabel, onConfirm, onCancel }: Props) {
  const { dialogRef, initialRef } = useDialog(onCancel);

  return (
    <div className="modal-backdrop backdrop-confirm" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div
        className="modal panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-body"
        ref={dialogRef}
      >
        <h2 id="confirm-title" className="modal-title">{title}</h2>
        <p id="confirm-body" className="small muted" style={{ lineHeight: 1.6, margin: '0 0 20px' }}>{body}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel} ref={initialRef}>Keep playing</button>
          <button type="button" className="btn" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
