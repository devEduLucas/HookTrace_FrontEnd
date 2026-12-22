import AuthPage from './features/auth';
import { GuidedTour } from './features/guide/GuidedTour';
import LandingPage from './features/landing';
import LegalPage from './features/legal';
import { NotFoundPage } from './features/not-found';
import { AppShell } from './app/layout/AppShell';
import { ThemeProvider } from './app/providers/ThemeProvider';
import { useAppController } from './app/hooks/useAppController';
import { LoadingState } from './shared/components/feedback';
import { ToastViewport } from './shared/components/ToastViewport';
import { DashboardPage } from './features/dashboard';
import { CreateEndpointModal, EndpointDetailsPage, EndpointsPage } from './features/endpoints';
import { EventDetailsPage, EventsPage } from './features/events';
import { ReplayModal, ReplayResultModal, ReplaysPage } from './features/replays';

function App() {
  const app = useAppController();
  const { route, theme, toggleTheme, user, dashboard, endpoints, endpoint, eventsPage, event, eventReplays,
    busy, error, filters, setFilters, createOpen, setCreateOpen, createBusy, createdEndpoint, captureUrl,
    replayEventId, setReplayEventId, replayBusy, selectedReplay, replayDetailsBusy, closeReplayDetails,
    toasts, dismissToast, navigate, retry, copy, finishAuth, logout, createEndpoint, closeCreate,
    guide, guideIndex, guideTotal, guideLoading, startGuide, previousGuideStep, nextGuideStep, closeGuide,
    openEndpoint, saveEndpoint, deleteEndpoint, rotateEndpoint, saveEndpointDestination,
    clearEndpointDestination, deleteEvent, openReplayDetails, executeReplay, notify } = app;

  const endpointsCount = route.kind === 'dashboard' || route.kind === 'replays'
    ? dashboard?.totals.endpoints ?? endpoints.length
    : endpoints.length;

  const renderContent = () => {
    if (route.kind === 'landing') return <LandingPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
    if (route.kind === 'legal') return <LegalPage doc={route.doc} theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
    if (route.kind === 'auth') {
      return (
        <AuthPage
          mode={route.mode}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={navigate}
          onAuthenticated={finishAuth}
          onRegistrationComplete={() => {
            navigate('/login');
            notify('Conta criada com sucesso', 'Entre com seu e-mail e senha para acessar o HookTrace.', 'success');
          }}
        />
      );
    }
    if (route.kind === 'not-found') return <NotFoundPage onNavigate={navigate} />;
    if (!user) return <div className="auth-loading"><LoadingState label="Validando sua sessão..." /></div>;

    return (
      <AppShell
        route={route}
        user={user}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
        onLogout={() => void logout()}
        onStartGuide={() => void startGuide()}
        guideLoading={guideLoading}
        endpointsCount={endpointsCount}
      >
        {route.kind === 'dashboard' && (
          <DashboardPage
            data={dashboard}
            loading={busy}
            error={error}
            onRetry={retry}
            onNavigate={navigate}
            onOpenReplay={(id) => void openReplayDetails(id)}
          />
        )}
        {route.kind === 'endpoints' && (
          <EndpointsPage
            endpoints={endpoints}
            loading={busy}
            error={error}
            onRetry={retry}
            onCreate={() => setCreateOpen(true)}
            onOpen={openEndpoint}
          />
        )}
        {route.kind === 'endpoint' && (
          <EndpointDetailsPage
            endpoint={endpoint}
            loading={busy}
            error={error}
            onRetry={retry}
            captureUrl={captureUrl}
            onCopy={(value) => void copy(value)}
            onSave={(values) => saveEndpoint(route.id, values)}
            onDelete={() => deleteEndpoint(route.id)}
            onRotate={() => rotateEndpoint(route.id)}
            onSetDestination={(url) => saveEndpointDestination(route.id, url)}
            onClearDestination={() => clearEndpointDestination(route.id)}
          />
        )}
        {route.kind === 'events' && (
          <EventsPage
            page={eventsPage}
            endpoints={endpoints}
            filters={filters}
            loading={busy}
            error={error}
            onRetry={retry}
            onFiltersChange={setFilters}
            onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
            onSelect={(id) => navigate(`/app/events/${id}`)}
          />
        )}
        {route.kind === 'event' && (
          <EventDetailsPage
            event={event}
            replays={eventReplays}
            loading={busy}
            error={error}
            onRetry={retry}
            onReplay={() => setReplayEventId(route.id)}
            onDelete={() => deleteEvent(route.id)}
            onOpenReplay={(id) => void openReplayDetails(id)}
          />
        )}
        {route.kind === 'replays' && (
          <ReplaysPage
            data={dashboard}
            loading={busy}
            error={error}
            onRetry={retry}
            onOpenReplay={(id) => void openReplayDetails(id)}
            onOpenEvent={(id) => id ? navigate(`/app/events/${id}`) : navigate('/app/events')}
          />
        )}
      </AppShell>
    );
  };

  return (
    <>
      <ThemeProvider theme={theme} />
      {renderContent()}
      <CreateEndpointModal
        open={createOpen}
        loading={createBusy}
        created={createdEndpoint}
        onCreate={(name, description) => void createEndpoint(name, description)}
        onClose={closeCreate}
        onCopy={(value) => void copy(value)}
      />
      <ReplayModal
        eventId={replayEventId}
        loading={replayBusy}
        onClose={() => setReplayEventId(null)}
        onSubmit={(destination) => void executeReplay(destination)}
      />
      <ReplayResultModal
        replay={selectedReplay}
        loading={replayDetailsBusy}
        onClose={closeReplayDetails}
      />
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
      {user && guide && guideIndex !== null && (
        <GuidedTour
          key={guide.id}
          step={guide}
          index={guideIndex}
          total={guideTotal}
          onPrevious={previousGuideStep}
          onNext={nextGuideStep}
          onClose={closeGuide}
        />
      )}
    </>
  );
}

export default App;
