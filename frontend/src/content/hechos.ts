import hechos from './hechos.json';

export type Hecho = (typeof hechos)[number];

// Every published figure or claim goes through here: an id missing from hechos.json throws.
export function hecho(id: string): Hecho {
  const h = hechos.find((x) => x.id === id);
  if (!h) throw new Error(`Fact not approved for publication: ${id}`);
  return h;
}

/** Whether a line backed by fact `id` may be painted; an unconfirmed fact is simply omitted. */
export const publicable = (id?: string) => !id || hechos.some((x) => x.id === id);
