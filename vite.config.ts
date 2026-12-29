import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

// CLS sob rede lenta (auditoria especializada 2026-12-29, AUD-04):
// sem preload, as fontes latinas só eram descobertas quando o React
// montava a tela (depois do download e da execução do bundle), e a
// troca da fonte de reserva pela Fraunces/Inter mudava a quebra de
// linha do cabeçalho em 320px, deslocando nav e main (CLS 0,1269).
// O preload injeta os arquivos latinos com hash no <head> gerado,
// para o download começar junto com o HTML, em paralelo ao bundle.
function preloadFontesLatinas(): Plugin {
  let base = '/';
  return {
    name: 'preload-fontes-latinas',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return [];
        return Object.keys(ctx.bundle)
          .filter((nome) => /(?:inter|fraunces)-latin-wght-normal-[^/]+\.woff2$/.test(nome))
          .sort()
          .map((nome) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              href: `${base}${nome}`,
              as: 'font',
              type: 'font/woff2',
              crossorigin: true,
            },
            injectTo: 'head' as const,
          }));
      },
    },
  };
}

export default defineConfig({
  base: '/dez-minutos/',
  plugins: [react(), tailwindcss(), preloadFontesLatinas()],
  build: {
    // Nada de asset embutido como data: URI: violaria a CSP
    // (`font-src 'self'`) e sujaria o console (baseline A39).
    assetsInlineLimit: 0,
  },
});
