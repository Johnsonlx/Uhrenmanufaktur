/** Baut quelle/ nach seite/: JavaScript und CSS gebündelt, Schriften vom eigenen Server, alle Pfade relativ. */
import { build } from 'esbuild';
import { cpSync, readdirSync, mkdirSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
rmSync('seite', { recursive: true, force: true }); mkdirSync('seite');
await build({ entryPoints: ['quelle/app.js', 'quelle/stil.css'], bundle: true, minify: true, format: 'esm', target: 'es2022', outdir: 'seite', loader: { '.woff2': 'file', '.woff': 'empty' }, assetNames: 'schriften/[name]-[hash]', legalComments: 'linked', external: ['./bilder/*'] });
const v = Date.now().toString(36);
const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'">`;
writeFileSync('seite/index.html', readFileSync('quelle/index.html', 'utf8').replace('<!--csp-->', csp).replace('stil.css', `stil.css?v=${v}`).replace('app.js', `app.js?v=${v}`));
if (existsSync('quelle/dateien')) cpSync('quelle/dateien', 'seite', { recursive: true });
for (const a of ['@fontsource', '@fontsource-variable']) if (existsSync(`node_modules/${a}`)) for (const n of readdirSync(`node_modules/${a}`)) cpSync(`node_modules/${a}/${n}/LICENSE`, `seite/schriften/LIZENZ-${n}.txt`);
writeFileSync('seite/.nojekyll', '');
console.log('gebaut');
