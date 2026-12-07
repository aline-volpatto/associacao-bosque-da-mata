import { shouldHydrate } from './hydration.js';

describe('shouldHydrate', () => {
  it.each([
    ['/', '/'],
    ['/calendario', '/calendario'],
    ['/calendario', '/calendario/'],
    ['/espaco-pet/registrar', '/espaco-pet/registrar/'],
  ])('hidrata o HTML de %s aberto em %s', (prerenderedPath, pathname) => {
    expect(shouldHydrate(prerenderedPath, pathname)).toBe(true);
  });

  it.each([
    ['/', '/calendario'],
    ['/', '/espaco-pet/um-pet'],
    ['/calendario', '/'],
    ['/calendario', '/eventos'],
  ])('não hidrata o HTML de %s aberto em %s', (prerenderedPath, pathname) => {
    expect(shouldHydrate(prerenderedPath, pathname)).toBe(false);
  });

  it('não hidrata quando o #root não tem rota marcada (desenvolvimento e 404.html)', () => {
    expect(shouldHydrate(undefined, '/')).toBe(false);
  });
});
