// Frescor (onda 5, 16/12/2026): orientações com fonte verificada;
// o teto obriga reverificar as fontes oficiais.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MAX_IDADE_DIAS = 365;
const VERIFICADO_EM = "2026-12-13";

describe("frescor dos dados", () => {
  it("fontes declaradas e dentro do teto de reverificação", () => {
    const dados = readFileSync(join(process.cwd(), "src/lib/dados.ts"), "utf8");
    expect(dados).toContain("FONTES (verificadas em 2026-12-13)");
    const idade = (Date.now() - Date.parse(VERIFICADO_EM)) / 86400000;
    expect(idade).toBeLessThanOrEqual(MAX_IDADE_DIAS);
  });
});
