import { Bell, CheckCircle2, X } from 'lucide-react';
import type { Toast } from '../../app/types';

export function ToastViewport({ toasts, onDismiss }: {
  toasts: Toast[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div className="toast-viewport" aria-live="polite">
      {toasts.map((toast) => (
        <div className={`toast toast-${toast.kind}`} key={toast.id}>
          <span>
            {toast.kind === 'success' ? <CheckCircle2 size={17} /> : toast.kind === 'error' ? <X size={17} /> : <Bell size={17} />}
          </span>
          <div>
            <strong>{toast.title}</strong>
            <p>{toast.message}</p>
          </div>
          <button type="button" onClick={() => onDismiss(toast.id)} aria-label="Dispensar">
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
