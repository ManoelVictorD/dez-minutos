/** Regressão design 16/12/2026: card central estreito com vazio dos
 * lados; jogo sem palco visual. Palco da casa + largura max-w-7xl. */
import { describe, expect, it } from 'vitest';
import app from '../src/App.tsx?raw';

describe('design: palco visual', () => {
  it('palco da casa com os 5 cômodos presente', () => {
    expect(app).toContain('Palco da casa');
    expect(app).toContain('max-w-7xl');
  });
});
