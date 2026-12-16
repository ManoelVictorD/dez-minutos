// Frescor (onda 5, 16/12/2026): orientações com fonte verificada em
// 2026-12-13 (ver cabeçalho de src/lib/dados.ts); o teto obriga reverificar.
import { describe, expect, it } from "vitest";
import { COMODOS, FOCOS } from "../src/lib/dados";

const MAX_IDADE_DIAS = 365;
const VERIFICADO_EM = "2026-12-13";

describe("frescor dos dados", () => {
  it("dados presentes e dentro do teto de reverificação das fontes", () => {
    expect(COMODOS.length).toBeGreaterThan(0);
    expect(FOCOS.length).toBeGreaterThan(0);
    const idade = (Date.now() - Date.parse(VERIFICADO_EM)) / 86400000;
    expect(idade).toBeLessThanOrEqual(MAX_IDADE_DIAS);
  });
});
