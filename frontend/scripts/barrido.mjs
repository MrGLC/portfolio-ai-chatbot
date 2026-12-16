// Uso: node scripts/barrido.mjs <carpeta>...   (npm run build lo corre sobre dist/)
// Falla (código 1) si lo publicado lleva un marcador de dato pendiente, un tema vetado o un dato privado.
// Sucesor corto del barrido de privacidad de p26, que no llegó al historial nuevo.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

export const REGLAS = [
  ['marcador-pendiente', /\bpendiente\b|\bpending: |\[CONFIRMAR|\[DATO QUE FALTA|no publicar|do not publish/i],
  ['tema-vetado', /genai[_ -]?image|\bfinanzas\b|fintech|\bsalud\b|\bhealth(care)?\b|enfermedad|tor[aá]cic|thoracic/i],
  ['ip-privada', /\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/],
  ['dominio-interno', /https?:\/\/[^\s"'`]+\.lab\b|\b(?:hq|hoy|calendar|homebox|rsvp)\.lab\b|nip\.io/i],
  ['ruta-usuario', /\/home\/[a-z]/],
];
const TEXTO = new Set(['.html', '.js', '.css', '.txt', '.xml', '.json', '.svg', '.webmanifest']);

function* archivos(ruta) {
  if (statSync(ruta).isDirectory()) for (const f of readdirSync(ruta)) yield* archivos(join(ruta, f));
  else if (TEXTO.has(extname(ruta))) yield ruta;
}

export function barrer(rutas) {
  const hallazgos = [];
  for (const ruta of rutas)
    for (const f of archivos(ruta))
      readFileSync(f, 'utf8')
        .split('\n')
        .forEach((linea, i) => {
          for (const [regla, re] of REGLAS) {
            const m = re.exec(linea);
            if (m) hallazgos.push(`${f}:${i + 1}: [${regla}] …${linea.slice(Math.max(0, m.index - 30), m.index + 40)}…`);
          }
        });
  return hallazgos;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rutas = process.argv.slice(2);
  if (!rutas.length) {
    console.error('uso: node scripts/barrido.mjs <carpeta>...');
    process.exit(2);
  }
  const hallazgos = barrer(rutas);
  for (const h of hallazgos) console.error(h);
  console.log(hallazgos.length ? `barrido: ${hallazgos.length} hallazgo(s)` : 'barrido: limpio');
  process.exit(hallazgos.length ? 1 : 0);
}
