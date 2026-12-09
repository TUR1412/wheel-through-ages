import { existsSync } from 'node:fs';
import { resolve, sep, extname } from 'node:path';

const root = resolve('dist');
if (!existsSync(resolve(root, 'index.html'))) throw new Error('Run bun run build first.');
const portArg = Bun.argv.find(a => a.startsWith('--port='));
const port = Number(portArg?.split('=')[1] || process.env.PORT || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port.');
const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8',
};
const server = Bun.serve({ hostname: '127.0.0.1', port, async fetch(req) {
  if (!['GET', 'HEAD'].includes(req.method)) return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  let pathname: string;
  try { pathname = decodeURIComponent(new URL(req.url).pathname); }
  catch { return new Response('Bad path', { status: 400 }); }
  const path = resolve(root, '.' + (pathname.endsWith('/') ? pathname + 'index.html' : pathname));
  if (!path.startsWith(root + sep)) return new Response('Not found', { status: 404 });
  const file = Bun.file(path);
  if (!(await file.exists())) return new Response('Not found', { status: 404 });
  const headers = new Headers({ 'Content-Type': mime[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' });
  let start = 0, end = file.size - 1, status = 200;
  const range = req.headers.get('Range');
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!m || (!m[1] && !m[2])) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + file.size } });
    if (!m[1]) start = Math.max(0, file.size - Number(m[2]));
    else { start = Number(m[1]); if (m[2]) end = Math.min(end, Number(m[2])); }
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= file.size || end < 0) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + file.size } });
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + file.size);
    status = 206;
  }
  headers.set('Content-Length', String(Math.max(0, end - start + 1)));
  return new Response(req.method === 'HEAD' ? null : file.slice(start, end + 1), { status, headers });
}});
console.log('Preview: http://127.0.0.1:' + server.port + '/');
