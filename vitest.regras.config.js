import { defineConfig } from 'vitest/config';

// Testes das regras do Firebase: precisam do emulador (Java 21), então rodam só no CI.
// Use `npm run test:regras`. O `npm test` não os inclui (ver vite.config.js).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/regras-test/**/*.test.js'],
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
