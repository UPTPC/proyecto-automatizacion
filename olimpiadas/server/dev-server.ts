import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { handleOlimpiadasHttp } from './handler.js';

const ROOT_DIR = process.cwd();
const PORT = Number(process.env.PORT || 3000);

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

const server = createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0] || '/';

  if (urlPath.startsWith('/olimpiadas/api') || urlPath.startsWith('/api/olimpiadas')) {
    await handleOlimpiadasHttp(req, res);
    return;
  }

  if (urlPath.startsWith('/olimpiadas/competencias')) {
    res.setHeader('X-Secret-Flag', 'FLAG{HTTP_HEADER_SECRET}');
    res.setHeader('X-Final-Challenge-Gateway', '?api_gateway=v2_token_endpoint&auth=UPTPC-2026-FINAL');
  }

  let relPath = normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  if (relPath === '/olimpiadas/competencias' || relPath.startsWith('/olimpiadas/competencias/')) {
    relPath = '/olimpiadas/competencias/index.html';
  } else if (relPath === '/olimpiadas/admin/competencias' || relPath.startsWith('/olimpiadas/admin/competencias/')) {
    relPath = '/olimpiadas/admin/competencias/index.html';
  } else if (relPath.endsWith('/')) {
    relPath = `${relPath}index.html`;
  }
  let filePath = join(ROOT_DIR, relPath);

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, 'index.html');
  } else if (!existsSync(filePath) && !extname(filePath) && existsSync(`${filePath}.html`)) {
    filePath = `${filePath}.html`;
  }

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    res.statusCode = 404;
    res.end('Not Found');
    return;
  }

  const ext = extname(filePath);
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`UPTPC local server running at http://localhost:${PORT}/olimpiadas/`);
});
