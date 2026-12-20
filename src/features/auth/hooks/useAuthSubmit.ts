import { useState } from 'react';
import { api, type User } from '../../../api';

/** Executa login/cadastro, carrega o usuário e expõe estado de envio e erro da API. */
export function useAuthSubmit(onAuthenticated: (user: User) => void) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const run = async (task: () => Promise<void>) => {
    setError('');
    setSubmitting(true);
    try {
      await task();
      onAuthenticated(await api.me());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível concluir a solicitação.');
    } finally {
      setSubmitting(false);
    }
  };
  return { submitting, error, run };
}
