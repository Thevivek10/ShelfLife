import { useState } from 'react';

// Needs a second click, so nothing is deleted by accident
export default function ConfirmButton({ children, confirmLabel, onConfirm }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setAsking(false);
    }
  }

  if (!asking) {
    return (
      <button type="button" className="button-quiet" onClick={() => setAsking(true)}>
        {children}
      </button>
    );
  }

  return (
    <span className="confirm">
      <button type="button" className="button-danger" disabled={busy} onClick={confirm} autoFocus>
        {confirmLabel}
      </button>
      <button
        type="button"
        className="button-quiet"
        disabled={busy}
        onClick={() => setAsking(false)}
      >
        Keep
      </button>
    </span>
  );
}
