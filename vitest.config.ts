import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    testTimeout: 15000,
    hookTimeout: 15000,
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["src/lib/**"],
      exclude: [],
      // Medido 16/12/2026 (onda 5): 95.18/94.57/100.00/98.30 (statements/branches/functions/lines).
      thresholds: { statements: 95, branches: 94, functions: 100, lines: 98 },
    },
  },
});
