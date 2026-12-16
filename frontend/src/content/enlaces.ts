// Enlaces públicos del sitio. Un solo lugar para cambiarlos.
export const DEMO = 'https://demo.luisgomez.app';
export const CODIGO_DEMO = 'https://github.com/MrGLC/lead-qualifier-mastra';
export const GITHUB = 'https://github.com/MrGLC';
export const DOI = 'https://doi.org/10.1007/978-3-031-46933-6_6';

/** Correo público. Vacío hasta que Luis lo confirme: entonces el contacto deja de apuntar a GitHub. */
export const CORREO = '';

export const contacto = (correo = CORREO) => (correo ? `mailto:${correo}` : GITHUB);
