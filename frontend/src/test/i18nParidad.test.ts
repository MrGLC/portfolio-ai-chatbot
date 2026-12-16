import { describe, it, expect } from 'vitest';
import { recursos } from '../i18n/config';

// Viene de p26: es y en dicen lo mismo, clave por clave.
const claves = (nodo: unknown, prefijo = ''): string[] =>
  nodo !== null && typeof nodo === 'object'
    ? Object.entries(nodo).flatMap(([k, v]) => claves(v, prefijo ? `${prefijo}.${k}` : k))
    : [prefijo];

describe('i18n', () => {
  it('es y en tienen los mismos espacios', () => {
    expect(Object.keys(recursos.es).sort()).toEqual(Object.keys(recursos.en).sort());
  });

  it.each(Object.keys(recursos.en))('«%s» tiene las mismas claves en es y en', (espacio) => {
    expect(claves(recursos.es[espacio]).sort()).toEqual(claves(recursos.en[espacio]).sort());
  });
});
