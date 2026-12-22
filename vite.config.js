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
      // Piso, não meta. Medido no CI da AB-123: 99,15 / 97,22 / 99,39 / 99,55
      // (instruções / ramos / funções / linhas). Local, sem firebase-client: 97,4 / 95,75 / 97,4 / 97,59.
      // O piso (97 / 94 / 97 / 97, decisão de 22/12/2026) fica cerca de 2 pontos abaixo do CI,
      // para só barrar quedas reais.
      thresholds: { statements: 97, branches: 94, functions: 97, lines: 97 },
    },
  },
});
