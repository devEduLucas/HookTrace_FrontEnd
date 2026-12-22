import { useEffect, useRef, useState } from 'react';
import { api } from '../../api';
import type { Theme } from '../../ui';
import { buildGuideSteps, type GuideStep } from '../../features/guide/guideSteps';
import { useNavigation } from './useNavigation';
import { useSession } from './useSession';
import { useWorkspaceData } from './useWorkspaceData';
import { useNotifications } from '../../shared/hooks/useNotifications';
import { useEndpointActions } from '../../features/endpoints/hooks/useEndpointActions';
import { useReplayActions } from '../../features/replays/hooks/useReplayActions';
import { useEventActions } from '../../features/events/hooks/useEventActions';

interface GuideOrigin {
  path: string;
  scrollX: number;
  scrollY: number;
}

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
  const [guideSteps, setGuideSteps] = useState<GuideStep[]>([]);
  const [guideIndex, setGuideIndex] = useState<number | null>(null);
  const [guideLoading, setGuideLoading] = useState(false);
  const guideOrigin = useRef<GuideOrigin | null>(null);

  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');

  const closeGuide = (restoreOrigin = true) => {
    const origin = guideOrigin.current;
    guideOrigin.current = null;
    setGuideIndex(null);
    setGuideSteps([]);

    if (restoreOrigin && origin) {
      if (window.location.pathname !== origin.path) navigate(origin.path);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          window.scrollTo({ left: origin.scrollX, top: origin.scrollY, behavior: 'instant' });
        });
      });
    }
  };

  const startGuide = async () => {
    if (guideLoading || !user) return;
    guideOrigin.current = {
      path: window.location.pathname,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
    };
    setGuideLoading(true);

    try {
      const endpointsRequest = workspace.endpoints.length > 0
        ? Promise.resolve(workspace.endpoints)
        : api.endpoints();
      const cachedEventsPage = workspace.eventsPage;
      const eventsRequest = cachedEventsPage && cachedEventsPage.content.length > 0
        ? Promise.resolve(cachedEventsPage)
        : api.events({ page: 0, size: 1 });

      const [endpointResult, eventResult] = await Promise.allSettled([
        endpointsRequest,
        eventsRequest,
      ]);

      const endpointId = endpointResult.status === 'fulfilled'
        ? endpointResult.value[0]?.id
        : undefined;
      const eventId = workspace.event?.id ?? (
        eventResult.status === 'fulfilled'
          ? eventResult.value.content[0]?.id
          : undefined
      );
      const steps = buildGuideSteps({ endpointId, eventId });

      setGuideSteps(steps);
      setGuideIndex(0);
      if (window.location.pathname !== steps[0].path) navigate(steps[0].path);
    } catch {
      // A help walkthrough must remain available even if the API is temporarily unavailable.
      const steps = buildGuideSteps();
      setGuideSteps(steps);
      setGuideIndex(0);
      if (window.location.pathname !== steps[0].path) navigate(steps[0].path);
    } finally {
      setGuideLoading(false);
    }
  };

  const moveGuide = (direction: -1 | 1) => {
    if (guideIndex === null) return;
    const nextIndex = guideIndex + direction;
    if (nextIndex < 0) return;
    if (nextIndex >= guideSteps.length) {
      closeGuide();
      return;
    }

    const nextStep = guideSteps[nextIndex];
    setGuideIndex(nextIndex);
    if (window.location.pathname !== nextStep.path) navigate(nextStep.path);
  };

  const logout = async () => {
    closeGuide(false);
    await endSession();
    workspace.setDashboard(null);
  };

  useEffect(() => {
    const closeForExpiredSession = () => closeGuide(false);
    window.addEventListener('hooktrace:session-expired', closeForExpiredSession);
    return () => window.removeEventListener('hooktrace:session-expired', closeForExpiredSession);
    // The session event owns this lifecycle; guide state is closed only when the event fires.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentGuideStep = guideIndex === null ? null : guideSteps[guideIndex] ?? null;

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
    guide: currentGuideStep,
    guideIndex,
    guideTotal: guideSteps.length,
    guideLoading,
    startGuide,
    previousGuideStep: () => moveGuide(-1),
    nextGuideStep: () => moveGuide(1),
    closeGuide: () => closeGuide(),
  };
}
