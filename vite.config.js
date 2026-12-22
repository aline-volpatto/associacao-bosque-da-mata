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
      // Piso, não meta. Medido local (22/12/2026, sem firebase-client): 97,4 / 95,75 / 97,4 / 97,59
      // (instruções / ramos / funções / linhas). Medido no CI: 99,15 / 97,22 / 99,39 / 99,55.
      // Fica 2 a 3 pontos abaixo do local e 4 a 5 abaixo do CI, para só barrar quedas reais.
      thresholds: { statements: 95, branches: 92, functions: 95, lines: 95 },
    },
  },
});
