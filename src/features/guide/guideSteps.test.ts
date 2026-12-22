import { describe, expect, it } from 'vitest';
import { buildGuideSteps } from './guideSteps';

describe('buildGuideSteps', () => {
  it('creates a complete tour using existing endpoint and event records', () => {
    const steps = buildGuideSteps({ endpointId: 7, eventId: 42 });

    expect(steps.map((step) => step.id)).toEqual([
      'navigation',
      'dashboard-metrics',
      'dashboard-activity',
      'endpoint-create',
      'endpoint-list',
      'endpoint-settings',
      'endpoint-capture',
      'endpoint-destination',
      'event-filters',
      'event-table',
      'event-inspector',
      'event-replay',
      'replay-history',
    ]);
    expect(steps.find((step) => step.id === 'endpoint-settings')?.path).toBe('/app/endpoints/7');
    expect(steps.find((step) => step.id === 'event-inspector')?.path).toBe('/app/events/42');
  });

  it('explains endpoint and event features without inventing records for a new account', () => {
    const steps = buildGuideSteps();

    expect(steps.map((step) => step.id)).toContain('endpoint-details-empty');
    expect(steps.map((step) => step.id)).toContain('event-inspector-empty');
    expect(steps.some((step) => step.id === 'endpoint-settings')).toBe(false);
    expect(steps.some((step) => step.id === 'event-replay')).toBe(false);
    expect(steps.every((step) => step.path.startsWith('/app/'))).toBe(true);
  });

  it('can guide an account with endpoints but no captured events', () => {
    const steps = buildGuideSteps({ endpointId: 5 });

    expect(steps.map((step) => step.id)).toContain('endpoint-destination');
    expect(steps.map((step) => step.id)).toContain('event-inspector-empty');
    expect(steps.some((step) => step.id === 'event-inspector')).toBe(false);
  });

  it('can guide an account with events but no existing endpoint detail', () => {
    const steps = buildGuideSteps({ eventId: 18 });

    expect(steps.map((step) => step.id)).toContain('endpoint-details-empty');
    expect(steps.map((step) => step.id)).toContain('event-replay');
    expect(steps.find((step) => step.id === 'event-replay')?.path).toBe('/app/events/18');
  });
});
