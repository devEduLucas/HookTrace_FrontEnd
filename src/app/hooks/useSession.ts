import { useEffect, useState } from 'react';
import { api, clearSession, type User } from '../../api';

export function useSession({
  navigate,
  notify,
}: {
  navigate: (path: string) => void;
  notify: (title: string, message: string, kind?: 'success' | 'error' | 'info') => void;
}) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const expired = () => {
      setUser(null);
      navigate('/login');
      notify('Sessão expirada', 'Entre novamente para continuar.', 'info');
    };
    window.addEventListener('hooktrace:session-expired', expired);
    return () => window.removeEventListener('hooktrace:session-expired', expired);
  }, [navigate, notify]);

  const finishAuth = (currentUser: User) => {
    setUser(currentUser);
    notify('Bem-vindo ao HookTrace', 'Seu workspace está pronto.', 'success');
    navigate('/app/dashboard');
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      clearSession();
    }
    setUser(null);
    navigate('/login');
    notify('Você saiu', 'Sua sessão foi encerrada.', 'success');
  };

  return { user, setUser, finishAuth, logout };
}
