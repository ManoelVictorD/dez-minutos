import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';

describe('App — fluxo jogável', () => {
  beforeEach(() => { window.localStorage.clear(); });

  it('mostra título, como jogar e botão de começar', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Dez Minutos/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Começar a inspeção/i })).toBeInTheDocument();
    expect(screen.getByText(/Clássico — 10 minutos/i)).toBeInTheDocument();
    expect(screen.getByText(/Rápido — 2 minutos/i)).toBeInTheDocument();
  });

  it('começa a inspeção e mostra cômodos e relógio de 10:00', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Começar a inspeção/i }));
    expect(screen.getByText('10:00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Quintal \(/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Inspecionar: Pneu velho/i })).toBeInTheDocument();
  });

  it('inspeciona um foco e elimina com a ação certa, com explicação', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Começar a inspeção/i }));
    await user.click(screen.getByRole('button', { name: /Inspecionar: Pneu velho/i }));
    expect(screen.getByText(/Qual ação elimina este foco/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Descartar no serviço de limpeza urbana/i }));
    expect(await screen.findByText(/Foco eliminado/i)).toBeInTheDocument();
    expect(screen.getByText(/1\/13/)).toBeInTheDocument();
  });

  it('ação errada mostra correção educativa e mantém o foco', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Começar a inspeção/i }));
    await user.click(screen.getByRole('button', { name: /Inspecionar: Pneu velho/i }));
    await user.click(screen.getByRole('button', { name: /Virar o pneu de lado/i }));
    expect(await screen.findByText(/Não resolveu/i)).toBeInTheDocument();
    expect(screen.getByText(/0\/13/)).toBeInTheDocument();
  });

  it('navega pelas abas Guia, Recordes e Fontes', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Guia dos focos' }));
    expect(screen.getByText(/Guia dos 13 focos/i)).toBeInTheDocument();
    expect(screen.getByText(/baseado nas orientações públicas/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Recordes' }));
    expect(screen.getByText(/Nenhum recorde ainda/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Fontes' }));
    expect(screen.getByText(/Fontes e limites/i)).toBeInTheDocument();
    expect(screen.getAllByRole('link').some((a) => a.getAttribute('href')?.includes('gov.br'))).toBe(true);
  });
});
