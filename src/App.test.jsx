import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import App from './App.jsx';

describe('App', () => {
  it('mostra o título da associação', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Associação Moradores Bosque da Mata' }),
    ).toBeInTheDocument();
  });
});

describe('index.html', () => {
  const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

  it('impede a indexação por buscadores', () => {
    const robots = new DOMParser()
      .parseFromString(html, 'text/html')
      .querySelector('meta[name="robots"]');
    expect(robots?.getAttribute('content')).toBe('noindex, nofollow');
  });

  it('não tem script inline (a CSP vai bloqueá-los)', () => {
    const scripts = html.match(/<script\b[^>]*>/g) ?? [];
    expect(scripts.length).toBeGreaterThan(0);
    scripts.forEach((tag) => expect(tag).toMatch(/\bsrc=/));
  });
});
