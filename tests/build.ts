import { build } from 'astro';
import { fileURLToPath } from 'node:url';

// The tests check the real static output, exactly as Vercel will serve it.
export const outDir = fileURLToPath(new URL('../node_modules/.cache/test-dist/', import.meta.url));

export default async function setup() {
  await build({ root: fileURLToPath(new URL('../', import.meta.url)), outDir, logLevel: 'error' });
}
