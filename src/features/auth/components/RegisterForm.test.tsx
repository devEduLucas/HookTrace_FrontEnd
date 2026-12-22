// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../../api';
import { RegisterForm } from './RegisterForm';

vi.mock('../../../api', () => ({
  api: {
    register: vi.fn(),
    login: vi.fn(),
    me: vi.fn(),
  },
}));

describe('RegisterForm', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates the account and returns to login without authenticating', async () => {
    const user = userEvent.setup();
    const onAuthenticated = vi.fn();
    const onRegistrationComplete = vi.fn();

    vi.mocked(api.register).mockResolvedValueOnce({
      id: 42,
      name: 'Eduardo Lucas',
      email: 'eduardo@example.com',
    });

    render(
      <RegisterForm
        onAuthenticated={onAuthenticated}
        onRegistrationComplete={onRegistrationComplete}
      />,
    );

    await user.type(screen.getByLabelText('Nome completo'), ' Eduardo Lucas ');
    await user.type(screen.getByLabelText('E-mail'), 'eduardo@example.com');
    await user.type(screen.getByLabelText('Senha'), 'SenhaSegura123');
    await user.type(screen.getByLabelText('Confirmar senha'), 'SenhaSegura123');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));

    await waitFor(() => {
      expect(onRegistrationComplete).toHaveBeenCalledTimes(1);
    });

    expect(api.register).toHaveBeenCalledWith('Eduardo Lucas', 'eduardo@example.com', 'SenhaSegura123');
    expect(api.login).not.toHaveBeenCalled();
    expect(api.me).not.toHaveBeenCalled();
    expect(onAuthenticated).not.toHaveBeenCalled();
  });

  it('stays on the registration form when the API rejects the account', async () => {
    const user = userEvent.setup();
    const onAuthenticated = vi.fn();
    const onRegistrationComplete = vi.fn();

    vi.mocked(api.register).mockRejectedValueOnce(new Error('E-mail já cadastrado.'));

    render(
      <RegisterForm
        onAuthenticated={onAuthenticated}
        onRegistrationComplete={onRegistrationComplete}
      />,
    );

    await user.type(screen.getByLabelText('Nome completo'), 'Eduardo Lucas');
    await user.type(screen.getByLabelText('E-mail'), 'eduardo@example.com');
    await user.type(screen.getByLabelText('Senha'), 'SenhaSegura123');
    await user.type(screen.getByLabelText('Confirmar senha'), 'SenhaSegura123');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));

    expect((await screen.findByRole('alert')).textContent).toContain('E-mail já cadastrado.');
    expect(onRegistrationComplete).not.toHaveBeenCalled();
    expect(onAuthenticated).not.toHaveBeenCalled();
    expect(api.login).not.toHaveBeenCalled();
  });
});
