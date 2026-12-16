import type { ShapeName } from '../components/JewelScene/chapterResolver';

/** Un traje de la joya por paso del método: del bruto (entender) a la corona (operar). */
export const TRAJES: ShapeName[] = ['ico', 'growth', 'knot', 'octa', 'crown'];

/** Imagen fija de cada paso (capturas del mismo 3D) para móvil, movimiento reducido o ahorro de datos. */
export const imagenDelPaso = (paso: number) => `/media/joya-${paso + 1}.webp`;
