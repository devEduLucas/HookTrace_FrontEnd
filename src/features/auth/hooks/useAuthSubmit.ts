import { useState } from 'react';
import { api, type User } from '../../../api';

type AuthSubmitOptions = {
  /** Registration must not create a session; login keeps this enabled. */
  authenticate?: boolean;
  onSuccess?: () => void;
};

/** Executes an auth request and manages its pending and API error states. */
export function useAuthSubmit(onAuthenticated: (user: User) => void) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const run = async (task: () => Promise<void>, options: AuthSubmitOptions = {}) => {
    setError('');
    setSubmitting(true);
    try {
      await task();
      if (options.authenticate !== false) {
        onAuthenticated(await api.me());
      }
      options.onSuccess?.();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível concluir a solicitação.');
    } finally {
      setSubmitting(false);
    }
  };

  return { submitting, error, run };
}
