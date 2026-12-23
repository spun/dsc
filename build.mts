import * as esbuild from 'esbuild'
import { cp, mkdir, rm } from 'node:fs/promises';

// delete any output folder if it already exists
await rm('public', { recursive: true, force: true });
// copy the static site
await cp('src-web', 'public', { recursive: true });
// create the folder for the bookmarklet
await mkdir('public/dist', { recursive: true });

await esbuild.build({
  entryPoints: ['src-bookmarklet/main.ts'],
  bundle: true,
  outfile: 'public/dist/main-bundle.js',
})
