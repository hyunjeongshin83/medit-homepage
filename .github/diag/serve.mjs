// 진단용(임시): GitHub Pages처럼 html·css·js를 gzip으로 내보내는 작은 정적 서버예요.
import http from 'http'; import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const root = path.resolve(process.argv[2] || '.'); const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.mp4': 'video/mp4', '.webm': 'video/webm' };
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  const ext = path.extname(f); const body = fs.readFileSync(f); const h = { 'Content-Type': T[ext] || 'application/octet-stream', 'Cache-Control': 'max-age=600' };
  if (/\.(html|css|js|json|svg)$/.test(ext) && /gzip/.test(q.headers['accept-encoding'] || '')) { h['Content-Encoding'] = 'gzip'; r.writeHead(200, h); return r.end(zlib.gzipSync(body)); }
  r.writeHead(200, h); r.end(body);
}).listen(8800);
