import * as esbuild from 'esbuild'
import { watch } from 'node:fs';
import { cp, mkdir, rm } from 'node:fs/promises';
import config from './dev.config.json' with { type: 'json' };


// Copies everything inside src-web/ into public/
const copyWeb = () => cp('src-web', 'public', { recursive: true });

// delete any output folder if it already exists
await rm('public', { recursive: true, force: true });
// copy the static site
await copyWeb();
// create the folder for the bookmarklet
await mkdir('public/dist', { recursive: true });

// Configure esbuild. This doesn't build anything yet.
// A "context" holds the settings so we can build repeatedly
const bundled = await esbuild.context({
  entryPoints: ['src-bookmarklet/main-bundle.ts'],
  bundle: true,
  outfile: 'public/dist/main-bundle.js',
})

// check if we ran "node build.mjs --watch"
const dev = process.argv.includes('--watch');
if (dev) {
  // Rebuild when the bookmarklet code changes
  await bundled.watch();
  // Copy the site again when anything in src-web/ changes
  watch('src-web', { recursive: true }, () => copyWeb().catch(console.error));
  // Serve public/ at http://localhost:<port>
  const { port } = await bundled.serve({ servedir: 'public', port: config.port, cors: { origin: '*' } });
  console.log(`http://localhost:${port}`);
} else {
  try {
    // Build once
    await bundled.rebuild()
  } finally {
    // Shut esbuild down so the script can exit
    await bundled.dispose()
  }
}
