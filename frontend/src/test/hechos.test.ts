import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import hechos from '../content/hechos.json';
import { hecho } from '../content/hechos';

const SRC = join(__dirname, '..');
// Published text = everything under src (tests excluded) plus index.html.
const publicados = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((f) => /\.(tsx?|jsx?|json|css)$/.test(f) && !/^test[\\/]/.test(f))
  .map((f) => join(SRC, f))
  .concat(join(SRC, '..', 'index.html'))
  .map((path) => ({ path, text: readFileSync(path, 'utf8') }));

// shortcut: only literal ids are scanned; a computed id is caught by the throw in hecho() at render time.
const idsUsados = (text: string) => [...text.matchAll(/\bhecho\(\s*['"`]([^'"`]+)['"`]/g)].map((m) => m[1]);
const marcas = (text: string) => /\[CONFIRMAR|\[DATO QUE FALTA/.test(text);

describe('hechos.json (public fact bank)', () => {
  it('only holds confirmed, complete facts with unique ids', () => {
    expect(hechos.length).toBeGreaterThan(0);
    for (const h of hechos) {
      expect(h.estado, h.id).toBe('confirmado');
      for (const campo of ['id', 'es', 'en', 'fuente', 'fecha'] as const) expect(h[campo], `${h.id}.${campo}`).toBeTruthy();
    }
    expect(new Set(hechos.map((h) => h.id)).size).toBe(hechos.length);
  });

  it('no published text carries an unresolved marker', () => {
    expect(publicados.length).toBeGreaterThan(10);
    expect(publicados.filter((f) => marcas(f.text)).map((f) => f.path)).toEqual([]);
    expect(marcas('100+ users [CONFIRMAR CON LUIS]')).toBe(true);
    expect(marcas('Price: [DATO QUE FALTA]')).toBe(true);
  });

  it('pages only use facts that exist in hechos.json', () => {
    const ids = new Set(hechos.map((h) => h.id));
    const ajenos = publicados.flatMap((f) => idsUsados(f.text).filter((id) => !ids.has(id)).map((id) => `${f.path}: ${id}`));
    expect(ajenos).toEqual([]);
    expect(idsUsados(`<Stat>{hecho('not-exported').es}</Stat>`)).toEqual(['not-exported']);
    expect(() => hecho('not-exported')).toThrow();
    expect(hecho('springer').fuente).toContain('doi.org');
  });
});
