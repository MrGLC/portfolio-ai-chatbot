import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { aIngles } from '../../scripts/html-en.mjs';
import en from '../i18n/locales/en/sitio.json';

describe('idioma del documento', () => {
  it('?lang= gana a la elección guardada y al navegador; título, lang y canonical lo siguen', async () => {
    document.head.innerHTML =
      '<meta name="description" content="x"><link rel="canonical" href="https://luisgomez.app/">';
    localStorage.setItem('i18nextLng', 'es');
    window.history.replaceState(null, '', '/?lang=en');
    const { default: i18n } = await import('../i18n/config');

    expect(i18n.resolvedLanguage).toBe('en');
    expect(document.title).toBe(en.meta.titulo);
    expect(document.documentElement.lang).toBe('en');
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', en.meta.descripcion);
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://luisgomez.app/?lang=en');

    window.history.replaceState(null, '', '/');
    await i18n.changeLanguage('es');
    expect(document.documentElement.lang).toBe('es');
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://luisgomez.app/');
  });

  it('index.en.html: lang, título, descripción, og y canonical en inglés', () => {
    const html = aIngles(readFileSync('index.html', 'utf8'), en.meta);
    expect(html).toContain('<html lang="en">');
    expect(html).toContain(`<title>${en.meta.titulo}</title>`);
    expect(html).toContain(`content="${en.meta.descripcion}"`);
    expect(html).toContain('content="I design, build and run AI agents with tests, spend caps and a person who approves what is critical."');
    expect(html).toContain('<link rel="canonical" href="https://luisgomez.app/?lang=en"');
    expect(html).toContain('<meta property="og:locale" content="en_US"');
    expect(html).not.toMatch(/Agentes de IA|es_MX" \/>\s*<meta property="og:locale:alternate" content="en_US/);
  });

  it('index.en.html falla fuerte si index.html cambia de forma', () => {
    expect(() => aIngles('<html lang="en"></html>', en.meta)).toThrow(/html-en/);
  });
});
