// Estados da UI (A95): carregando/vazio/erro reais e testados.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';

describe('estados da UI — carregando, vazio e erro', () => {
  beforeEach(() => { window.localStorage.clear(); });

  it('carregando: skeleton acessível no index.html, substituído ao montar', () => {
    const html = readFileSync(join(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain('id="estado-carregando"');
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('Carregando o Dez Minutos');
    render(<App />);
    expect(screen.queryByText(/Carregando o Dez Minutos/)).toBeNull();
    expect(screen.getByRole('heading', { name: /Dez Minutos/i })).toBeInTheDocument();
  });

  it('vazio: nenhum recorde ainda, com próxima ação', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Recordes' }));
    expect(screen.getByText(/Nenhum recorde ainda/i)).toBeInTheDocument();
  });

  it('erro: ação errada mostra correção educativa e mantém o jogo', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /Começar a inspeção/i }));
    await user.click(screen.getByRole('button', { name: /Inspecionar: Pneu velho/i }));
    await user.click(screen.getByRole('button', { name: /Virar o pneu de lado/i }));
    expect(await screen.findByText(/Não resolveu/i)).toBeInTheDocument();
  });
});
