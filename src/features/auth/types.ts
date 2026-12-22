import type { User } from '../../api';
import type { Theme } from '../../ui';

export type AuthMode = 'login' | 'register';
export type AuthPageProps = {
  mode: AuthMode;
  theme: Theme;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
  onAuthenticated: (user: User) => void;
  onRegistrationComplete: () => void;
};
