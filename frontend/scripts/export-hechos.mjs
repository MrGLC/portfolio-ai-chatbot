// Usage: node scripts/export-hechos.mjs <path to the private fact bank>
// This repo is public: only confirmed facts and only the public fields leave the bank.
import { readFileSync, writeFileSync } from 'node:fs';

const banco = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const publicos = banco
  .filter((h) => h.estado === 'confirmado')
  .map(({ id, es, en, fuente, fecha, estado }) => ({ id, es, en, fuente, fecha, estado }));
writeFileSync(new URL('../src/content/hechos.json', import.meta.url), JSON.stringify(publicos, null, 2) + '\n');
console.log(`${publicos.length} of ${banco.length} facts exported`);
