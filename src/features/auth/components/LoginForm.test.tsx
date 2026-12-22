// @vitest-environment jsdom

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../../api';
import { LoginForm } from './LoginForm';

vi.mock('../../../api', () => ({
  api: {
    login: vi.fn(),
    me: vi.fn(),
  },
}));

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates the authenticated session and reports the current user after login', async () => {
    const user = userEvent.setup();
    const onAuthenticated = vi.fn();
    const authenticatedUser = {
      id: 42,
      name: 'Eduardo Lucas',
      email: 'eduardo@example.com',
    };

    vi.mocked(api.login).mockResolvedValueOnce({
      accessToken: 'access-token',
      tokenType: 'Bearer',
      expiresIn: 900,
      refreshToken: 'refresh-token',
      refreshExpiresIn: 3600,
    });
    vi.mocked(api.me).mockResolvedValueOnce(authenticatedUser);

    render(<LoginForm onAuthenticated={onAuthenticated} />);

    await user.type(screen.getByLabelText('E-mail'), 'eduardo@example.com');
    await user.type(screen.getByLabelText('Senha'), 'SenhaSegura123');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => {
      expect(onAuthenticated).toHaveBeenCalledWith(authenticatedUser);
    });

    expect(api.login).toHaveBeenCalledWith('eduardo@example.com', 'SenhaSegura123');
    expect(api.me).toHaveBeenCalledTimes(1);
  });
});
