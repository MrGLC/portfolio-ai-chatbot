import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { barrer } from '../../scripts/barrido.mjs';

const dirs: string[] = [];
const carpeta = (texto: string) => {
  const d = mkdtempSync(join(tmpdir(), 'barrido-'));
  dirs.push(d);
  writeFileSync(join(d, 'app.js'), texto);
  return d;
};
afterEach(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

// Las cadenas se arman por partes para que este archivo no parezca un hallazgo.
describe('barrido de lo publicado', () => {
  it('lo limpio pasa, incluido código minificado típico', () => {
    expect(barrer([carpeta('const a={pending:null,lab:1};x="v1.2.3.4";fetch("/media/x.mp4")\n')])).toEqual([]);
  });

  it('los textos y archivos públicos del repo pasan el barrido (no solo dist/ al compilar)', () => {
    expect(barrer(['src/i18n/locales', 'public', 'index.html'])).toEqual([]);
  });

  it.each([
    ['marcador-pendiente', '<span>' + 'pendi' + 'ente: correo</span>'],
    ['marcador-pendiente', 'Mockup B · do not ' + 'publish'],
    ['tema-vetado', 'trabajé en fin' + 'tech'],
    ['tema-vetado', 'genAI_' + 'ImageLearning'],
    ['ip-privada', 'http://192.' + '168.1.5/'],
    ['dominio-interno', 'https://hq' + '.lab/api'],
    ['ruta-usuario', '/ho' + 'me/alguien/x'],
  ])('detecta %s con archivo y línea', (regla, linea) => {
    const [h] = barrer([carpeta(`ok\n${linea}\n`)]);
    expect(h).toMatch(new RegExp(`app\\.js:2: \\[${regla}\\]`));
  });
});
