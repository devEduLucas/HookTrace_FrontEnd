import { useState } from 'react';
import type { Theme } from '../../ui';
import { useNavigation } from './useNavigation';
import { useSession } from './useSession';
import { useWorkspaceData } from './useWorkspaceData';
import { useNotifications } from '../../shared/hooks/useNotifications';
import { useEndpointActions } from '../../features/endpoints/hooks/useEndpointActions';
import { useReplayActions } from '../../features/replays/hooks/useReplayActions';
import { useEventActions } from '../../features/events/hooks/useEventActions';

export function useAppController() {
  const { pathname, route, navigate } = useNavigation();
  const { toasts, notify, dismissToast, copy } = useNotifications();
  const { user, setUser, finishAuth, logout: endSession } = useSession({ navigate, notify });
  const workspace = useWorkspaceData({ pathname, route, user, setUser, navigate });
  const endpoints = useEndpointActions({
    navigate,
    notify,
    setEndpoint: workspace.setEndpoint,
    setEndpoints: workspace.setEndpoints,
    setDashboard: workspace.setDashboard,
  });
  const replays = useReplayActions({ notify, retry: workspace.retry });
  const events = useEventActions({ navigate, notify, retry: workspace.retry });
  const [theme, setTheme] = useState<Theme>(() => localStorage.getItem('hooktrace.theme') === 'light' ? 'light' : 'dark');

  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');

  const logout = async () => {
    await endSession();
    workspace.setDashboard(null);
  };

  return {
    pathname,
    route,
    navigate,
    theme,
    toggleTheme,
    user,
    finishAuth,
    logout,
    ...workspace,
    ...endpoints,
    ...events,
    ...replays,
    toasts,
    notify,
    dismissToast,
    copy,
  };
}
