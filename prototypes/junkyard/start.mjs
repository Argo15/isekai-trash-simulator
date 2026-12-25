// Builds the yard and serves it: node prototypes/junkyard/start.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { writeYard } from './build.mjs';

writeYard();
const files = {
  '/': ['index.html', 'text/html'], '/style.css': ['style.css', 'text/css'], '/yard.json': ['yard.json', 'application/json'],
  '/logic.js': ['logic.js', 'text/javascript'], '/parts.js': ['parts.js', 'text/javascript'], '/game.js': ['game.js', 'text/javascript'],
};
const port = process.env.PORT || 5180;
createServer(async (req, res) => {
  const hit = files[new URL(req.url, 'http://x').pathname];
  if (!hit) return res.writeHead(404).end('Not found');
  res.writeHead(200, { 'content-type': `${hit[1]}; charset=utf-8`, 'cache-control': 'no-store' });
  res.end(await readFile(new URL(hit[0], import.meta.url)));
}).listen(port, '127.0.0.1', () => console.log(`Trope Junkyard: http://localhost:${port}`));
