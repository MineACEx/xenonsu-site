/**
 * GitHub Pages has no server-side rewrites.
 *
 * A request for /zh/docs/guide/lkm looks for that path on disk, finds nothing,
 * and serves 404.html — so 404.html is made a byte copy of index.html and the
 * SPA router takes over from there. The status code is still 404, which is the
 * trade-off every client-rendered site on Pages makes.
 *
 * The CNAME file that GitHub Pages reads lives in public/ and is copied through
 * by Vite, so it is already present here.
 */
import { copyFile, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

await copyFile(join(dist, 'index.html'), join(dist, '404.html'));

// Fail the build rather than silently deploying without a custom domain: a
// missing CNAME downgrades the site to the github.io project path, which breaks
// every absolute asset URL.
const cname = (await readFile(join(dist, 'CNAME'), 'utf8')).trim();
if (cname !== 'xenonsu.cn') {
  throw new Error(`dist/CNAME is "${cname}", expected xenonsu.cn`);
}

console.log('postbuild: 404.html copied, CNAME verified ->', cname);
