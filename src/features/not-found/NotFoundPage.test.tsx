// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NotFoundPage } from './NotFoundPage';

describe('NotFoundPage', () => {
  it('shows a dedicated 404 state and offers safe navigation', () => {
    const onNavigate = vi.fn();

    render(<NotFoundPage onNavigate={onNavigate} />);

    expect(screen.getByRole('heading', { name: 'Não encontramos essa página.' })).toBeTruthy();
    expect(screen.getByText('ERRO 404')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Voltar ao início/i }));
    expect(onNavigate).toHaveBeenCalledWith('/');

    fireEvent.click(screen.getByRole('button', { name: /Entrar na plataforma/i }));
    expect(onNavigate).toHaveBeenCalledWith('/login');
  });
});
