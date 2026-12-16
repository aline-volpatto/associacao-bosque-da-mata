import { defineConfig } from 'vitest/config';

// Testes das regras do Firebase: precisam do emulador (Java 21), então rodam só no CI.
// Use `npm run test:regras`. O `npm test` não os inclui (ver vite.config.js).
// Arquivos em sequência: todos usam o mesmo projeto e o mesmo emulador (dados e regras compartilhados).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/regras-test/**/*.test.js'],
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
