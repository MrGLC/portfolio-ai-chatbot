import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// The page only asks hechos.json whether a fact is confirmed (publicable()); the visible text lives in
// i18n. Ship ids only so the bundle never carries fact wording the page does not paint.
const HECHOS = '\0hechos-solo-ids';
const hechosSoloIds = (): Plugin => ({
  name: 'hechos-solo-ids',
  apply: 'build',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (!source.endsWith('hechos.json')) return null;
    const r = await this.resolve(source, importer, { ...options, skipSelf: true });
    return r && r.id.endsWith('/src/content/hechos.json') ? HECHOS : null;
  },
  load(id) {
    if (id !== HECHOS) return null;
    const ruta = new URL('./src/content/hechos.json', import.meta.url);
    const ids = (JSON.parse(readFileSync(ruta, 'utf8')) as { id: string }[]).map(({ id }) => ({ id }));
    return `export default ${JSON.stringify(ids)};`;
  },
});

export default defineConfig({
  plugins: [hechosSoloIds(), react()],
  server: { port: 3000 },
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'ES2020',
  },
});
