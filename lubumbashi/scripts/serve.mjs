// Petit serveur statique pour public/ (les données sont chargées par fetch, impossible en file://)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.bin': 'application/octet-stream',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
export function serve(root, port = 0) {
  return new Promise((res) => {
    const srv = createServer(async (req, rep) => {
      const p = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^([/\\])+/, '');
      try { const b = await readFile(join(root, p || 'index.html')); rep.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); rep.end(b); }
      catch { rep.writeHead(404); rep.end(); }
    });
    srv.listen(port, '127.0.0.1', () => res({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}
if (process.argv[1].endsWith('serve.mjs')) { const { url } = await serve(new URL('../public', import.meta.url).pathname, 8080); console.log(url); }
