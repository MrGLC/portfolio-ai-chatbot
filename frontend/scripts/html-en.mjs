// Uso: node scripts/html-en.mjs <dist>   (npm run build lo corre)
// Escribe <dist>/index.en.html: el mismo index.html con lang, título, descripción, og y canonical en inglés.
// Los bots que no ejecutan JS (WhatsApp, LinkedIn, X) ven esto cuando Caddy sirve ?lang=en con él.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const escapar = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function aIngles(html, { titulo, descripcion }) {
  const corta = descripcion.split('. ')[0].replace(/\.?$/, '.'); // og:description es la primera frase, como en español
  const cambios = [
    [/<html lang="es">/, '<html lang="en">'],
    [/<title>[^<]*<\/title>/, `<title>${escapar(titulo)}</title>`],
    [/(name="description"\s+content=")[^"]*"/, `$1${escapar(descripcion)}"`],
    [/(rel="canonical" href=")[^"]*"/, '$1https://luisgomez.app/?lang=en"'],
    [/(property="og:url" content=")[^"]*"/, '$1https://luisgomez.app/?lang=en"'],
    [/(property="og:title" content=")[^"]*"/, `$1${escapar(titulo)}"`],
    [/(property="og:description"\s+content=")[^"]*"/, `$1${escapar(corta)}"`],
    [/(property="og:locale" content=")es_MX"/, '$1en_US"'],
    [/(property="og:locale:alternate" content=")en_US"/, '$1es_MX"'],
  ];
  for (const [re, por] of cambios) {
    if (!re.test(html)) throw new Error(`html-en: index.html ya no trae ${re}`);
    html = html.replace(re, por);
  }
  return html;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dist = process.argv[2] ?? 'dist';
  const { meta } = JSON.parse(readFileSync(new URL('../src/i18n/locales/en/sitio.json', import.meta.url), 'utf8'));
  writeFileSync(join(dist, 'index.en.html'), aIngles(readFileSync(join(dist, 'index.html'), 'utf8'), meta));
  console.log('html-en: index.en.html listo');
}
