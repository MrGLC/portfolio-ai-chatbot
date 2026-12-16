import hechos from './hechos.json';

export type Hecho = (typeof hechos)[number];

// Every published figure or claim goes through here: an id missing from hechos.json throws.
export function hecho(id: string): Hecho {
  const h = hechos.find((x) => x.id === id);
  if (!h) throw new Error(`Fact not approved for publication: ${id}`);
  return h;
}
