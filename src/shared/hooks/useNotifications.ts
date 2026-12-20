import { useCallback, useState } from 'react';
import type { Toast } from '../../app/types';

export function useNotifications() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((title: string, message: string, kind: Toast['kind'] = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((current) => [...current, { id, title, message, kind }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4500);
  }, []);

  const dismissToast = (id: number) => setToasts((current) => current.filter((toast) => toast.id !== id));

  const copy = useCallback(async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify('Copiado', 'Conteúdo copiado para a área de transferência.', 'success');
    } catch {
      notify('Não foi possível copiar', 'Selecione o conteúdo e copie manualmente.', 'error');
    }
  }, [notify]);

  return { toasts, notify, dismissToast, copy };
}
