import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { configDefaults } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  build: { sourcemap: false },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    // Testes das regras precisam do emulador (Java): rodam só no CI, com `npm run test:regras`.
    exclude: [...configDefaults.exclude, 'src/regras-test/**'],
    coverage: {
      reporter: ['text', 'html'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/test/**'],
      // Piso, não meta: medido em 22/12/2026 (97,4% instruções, 95,75% ramos, 97,4% funções,
      // 97,59% linhas); fica ~2 a 3 pontos abaixo para só barrar quedas reais. Suba junto com a cobertura.
      thresholds: { statements: 95, branches: 92, functions: 95, lines: 95 },
    },
  },
});
