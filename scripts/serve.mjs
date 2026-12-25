// Tiny static server for local use: npm start, then open http://localhost:5173
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join, normalize, sep } from 'node:path';

// The game is at /, and the Book Of Tropes at /book/.
const game = fileURLToPath(new URL('../game', import.meta.url));
const book = fileURLToPath(new URL('../app', import.meta.url));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
const port = process.env.PORT || 5173;

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/book') return res.writeHead(302, { location: '/book/' }).end();
    const root = path.startsWith('/book/') ? book : game;
    if (root === book) path = path.slice('/book'.length);
    const file = normalize(join(root, path.endsWith('/') ? path + 'index.html' : path));
    if (!file.startsWith(root + sep)) throw new Error('outside the folder');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': `${types[extname(file)] || 'application/octet-stream'}; charset=utf-8` });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`The game:       http://localhost:${port}\nBook Of Tropes: http://localhost:${port}/book/`));
