// Bundles the Frukostdator web app with local React and fonts, so the demo makes no third-party requests.
import { build } from 'esbuild';
import { copyFile, mkdir } from 'node:fs/promises';

const out = 'public/demos/frukostdator';
await mkdir(out, { recursive: true });
await build({
  entryPoints: ['src/demo/app.jsx'],
  outfile: `${out}/app.js`,
  bundle: true, minify: true, target: 'es2020', legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.woff2': 'file', '.webp': 'file' }, assetNames: '[name]',
});
await copyFile('src/demo/index.html', `${out}/index.html`);
