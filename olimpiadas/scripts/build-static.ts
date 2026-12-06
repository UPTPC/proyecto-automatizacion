import { cpSync, mkdirSync, rmSync } from 'node:fs';

const DIST_DIR = 'dist';

rmSync(DIST_DIR, { recursive: true, force: true });
mkdirSync(DIST_DIR, { recursive: true });

const entries: Array<[string, string]> = [
  ['index.html', `${DIST_DIR}/index.html`],
  ['lista.html', `${DIST_DIR}/lista.html`],
  ['img', `${DIST_DIR}/img`],
  ['olimpiadas/index.html', `${DIST_DIR}/olimpiadas/index.html`],
  ['olimpiadas/competencias/index.html', `${DIST_DIR}/olimpiadas/competencias/index.html`],
  ['olimpiadas/admin/index.html', `${DIST_DIR}/olimpiadas/admin/index.html`],
  ['olimpiadas/admin/competencias/index.html', `${DIST_DIR}/olimpiadas/admin/competencias/index.html`],
  ['olimpiadas/styles.css', `${DIST_DIR}/olimpiadas/styles.css`],
  ['olimpiadas/cyberpunk.css', `${DIST_DIR}/olimpiadas/cyberpunk.css`],
  ['olimpiadas/cyberpunk-fx.js', `${DIST_DIR}/olimpiadas/cyberpunk-fx.js`],
  ['olimpiadas/assets', `${DIST_DIR}/olimpiadas/assets`],
];

for (const [src, dest] of entries) {
  cpSync(src, dest, { recursive: true });
}

console.log(`Static output prepared in ${DIST_DIR}/`);
