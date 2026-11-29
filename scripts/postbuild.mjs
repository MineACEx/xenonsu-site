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

// CNAME is optional.
//
// While the custom domain is not yet resolving, shipping a CNAME file is worse
// than shipping none: GitHub Pages reads it, rebinds the repository to that
// domain, and github.io/<repo>/ stops answering — so neither address works.
// Deploy without it, confirm the fallback URL, then add the file back once DNS
// has propagated.
try {
  const cname = (await readFile(join(dist, 'CNAME'), 'utf8')).trim();
  console.log('postbuild: 404.html copied, CNAME ->', cname);
} catch {
  console.log('postbuild: 404.html copied, no CNAME (serving from github.io project path)');
}
