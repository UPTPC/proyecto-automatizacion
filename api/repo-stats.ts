import type { VercelRequest, VercelResponse } from '@vercel/node';

const GITHUB_ORG = 'UPTPC';
const REPO_NAME_RE = /^[A-Za-z0-9._-]+$/;
const BRANCH_NAME_RE = /^[A-Za-z0-9._/-]+$/;

const BOILERPLATE_EXACT = new Set([
  'readme',
  'readme.md',
  'readme.txt',
  'readme.rst',
  'license',
  'license.md',
  'license.txt',
  'copying',
  'copying.md',
  'notice',
  'notice.md',
  'contributing.md',
  'code_of_conduct.md',
  'security.md',
  'changelog.md',
  '.gitignore',
  '.gitattributes',
  '.gitkeep',
  '.editorconfig',
  '.ds_store',
  'thumbs.db',
]);

const DOCUMENT_EXTENSIONS: Record<string, string> = {
  pdf: 'Libro / PDF',
  epub: 'Libro Digital (EPUB)',
  mobi: 'Libro Digital (MOBI)',
  djvu: 'Libro Digital (DjVu)',
  docx: 'Documento Word',
  doc: 'Documento Word',
  odt: 'Documento ODT',
  rtf: 'Documento RTF',
  pptx: 'Presentación',
  ppt: 'Presentación',
  odp: 'Presentación',
  xlsx: 'Hoja de Cálculo',
  xls: 'Hoja de Cálculo',
};

const CODE_EXTENSIONS = new Set([
  'js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'py', 'php', 'java', 'c', 'h',
  'cpp', 'hpp', 'cc', 'cs', 'go', 'rs', 'rb', 'dart', 'vue', 'svelte',
  'html', 'htm', 'css', 'scss', 'sass', 'less', 'sql', 'sh', 'bash',
  'ps1', 'kt', 'swift', 'r', 'm', 'pl', 'lua',
]);

interface GitTreeItem {
  path?: string;
  type?: string;
  size?: number;
}

interface GitTreeResponse {
  tree?: GitTreeItem[];
  truncated?: boolean;
}

interface GitCommitItem {
  sha?: string;
  commit?: {
    message?: string;
    author?: {
      name?: string;
      date?: string;
    };
    committer?: {
      date?: string;
    };
  };
}

interface TrafficViewsResponse {
  count?: number;
  uniques?: number;
  views?: Array<{ timestamp?: string; count?: number; uniques?: number }>;
}

function getQueryString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function parseLastPageFromLink(linkHeader: string | null): number | null {
  if (!linkHeader) return null;
  const match = linkHeader.match(/[?&]page=(\d+)>;\s*rel="last"/i);
  if (!match?.[1]) return null;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function isBoilerplateFile(filePath: string): boolean {
  const normalized = filePath.toLowerCase();
  if (normalized.startsWith('.github/')) return true;
  const baseName = normalized.split('/').pop() ?? normalized;
  if (BOILERPLATE_EXACT.has(baseName)) return true;
  return false;
}

function getExtension(filePath: string): string {
  const baseName = filePath.split('/').pop() ?? filePath;
  const dotIdx = baseName.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === baseName.length - 1) return '';
  return baseName.slice(dotIdx + 1).toLowerCase();
}

function buildHeaders(tokenOverride?: string): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'UPTPC-Catalogo-Repositorios',
  };
  const token =
    tokenOverride ??
    (process.env.GITHUB_TOKEN?.trim() || process.env.GITHUB_TOKEN_OLIMPIADAS?.trim());
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function getRepoStatsTokenCandidates(): Array<string | undefined> {
  const ordered = [
    process.env.GITHUB_TOKEN?.trim(),
    process.env.GITHUB_TOKEN_OLIMPIADAS?.trim(),
  ].filter((t): t is string => Boolean(t));
  const unique = Array.from(new Set(ordered));
  return unique.length > 0 ? [...unique, undefined] : [undefined];
}

function fetchRepoProbeBundle(baseUrl: string, branch: string, headers: Record<string, string>) {
  return Promise.all([
    fetch(`${baseUrl}/commits?per_page=1&sha=${encodeURIComponent(branch)}`, { headers }),
    fetch(`${baseUrl}/branches?per_page=1`, { headers }),
    fetch(`${baseUrl}/git/trees/${encodeURIComponent(branch)}?recursive=1`, { headers }),
    headers.Authorization
      ? fetch(`${baseUrl}/traffic/views?per=day`, { headers }).catch(() => null)
      : Promise.resolve(null),
  ]);
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const repo = getQueryString(req.query.repo).trim();
  const branchParam = getQueryString(req.query.branch).trim();

  if (!repo || !REPO_NAME_RE.test(repo)) {
    res.status(400).json({ error: 'Invalid repository name' });
    return;
  }

  const branch = branchParam && BRANCH_NAME_RE.test(branchParam) ? branchParam : 'main';
  const baseUrl = `https://api.github.com/repos/${GITHUB_ORG}/${encodeURIComponent(repo)}`;
  const tokenCandidates = getRepoStatsTokenCandidates();

  try {
    let headers = buildHeaders(tokenCandidates[0]);
    let [commitsRes, branchesRes, treeResInitial, trafficRes] = await fetchRepoProbeBundle(
      baseUrl,
      branch,
      headers
    );

    if (commitsRes.status === 401 && tokenCandidates.length > 1) {
      for (let i = 1; i < tokenCandidates.length; i++) {
        headers = buildHeaders(tokenCandidates[i]);
        [commitsRes, branchesRes, treeResInitial, trafficRes] = await fetchRepoProbeBundle(
          baseUrl,
          branch,
          headers
        );
        if (commitsRes.status !== 401) break;
      }
    }

    // 0. Traffic (visitas últimos 14 días) — requiere token con acceso push/admin
    let traffic: { views: number; uniques: number; daily: number[] } | null = null;
    if (trafficRes && trafficRes.ok) {
      try {
        const trafficData = (await trafficRes.json()) as TrafficViewsResponse;
        const dailyMap = new Map<string, number>();
        for (const v of trafficData.views ?? []) {
          if (v.timestamp) dailyMap.set(v.timestamp.slice(0, 10), v.count ?? 0);
        }
        // Serie continua de 14 días (rellena con 0 los días sin visitas)
        const daily: number[] = [];
        const today = new Date();
        for (let i = 13; i >= 0; i--) {
          const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
          daily.push(dailyMap.get(d.toISOString().slice(0, 10)) ?? 0);
        }
        traffic = {
          views: trafficData.count ?? 0,
          uniques: trafficData.uniques ?? 0,
          daily,
        };
      } catch {
        traffic = null;
      }
    }

    let treeRes = treeResInitial;
    let resolvedBranch = branch;
    if (treeRes.status === 404 && branch === 'main') {
      const fallbackTree = await fetch(`${baseUrl}/git/trees/master?recursive=1`, { headers });
      if (fallbackTree.ok) {
        treeRes = fallbackTree;
        resolvedBranch = 'master';
      }
    }

    if (commitsRes.status === 403 && branchesRes.status === 403) {
      res.status(429).json({ error: 'GitHub API rate limit reached' });
      return;
    }

    // 1. Commits count & latest commit
    let commitsCount: number | null = null;
    let lastCommit: { message: string; author: string; date: string; sha: string } | null = null;
    if (commitsRes.ok) {
      const lastPage = parseLastPageFromLink(commitsRes.headers.get('link'));
      const commitsData = (await commitsRes.json()) as GitCommitItem[];
      if (Array.isArray(commitsData)) {
        commitsCount = lastPage ?? commitsData.length;
        const latest = commitsData[0];
        if (latest) {
          const rawMsg = latest.commit?.message ?? '';
          lastCommit = {
            message: rawMsg.split('\n')[0]?.trim() ?? '',
            author: latest.commit?.author?.name ?? 'Colaborador UPTPC',
            date: latest.commit?.author?.date ?? latest.commit?.committer?.date ?? '',
            sha: (latest.sha ?? '').slice(0, 7),
          };
        }
      }
    } else if (commitsRes.status === 409) {
      // Empty repository
      commitsCount = 0;
    }

    // 2. Branches count
    let branchesCount: number | null = null;
    if (branchesRes.ok) {
      const lastPage = parseLastPageFromLink(branchesRes.headers.get('link'));
      const branchesData = (await branchesRes.json()) as unknown[];
      if (Array.isArray(branchesData)) {
        branchesCount = lastPage ?? branchesData.length;
      }
    }

    // 3. Files & publication analysis
    let totalFiles: number | null = null;
    let publishedFilesCount: number | null = null;
    let isPublication = false;
    let publicationLabel = '';
    let contentSizeBytes = 0;
    let truncated = false;
    const publishedFiles: Array<{
      name: string;
      path: string;
      size: number;
      ext: string;
      kind: string;
      url: string;
    }> = [];
    const extensions: Array<{ ext: string; count: number; pct: number }> = [];

    if (treeRes.ok) {
      const treeData = (await treeRes.json()) as GitTreeResponse;
      truncated = Boolean(treeData.truncated);
      const blobs = (treeData.tree ?? []).filter(
        (item): item is Required<Pick<GitTreeItem, 'path' | 'type'>> & { size?: number } =>
          item.type === 'blob' && typeof item.path === 'string'
      );

      totalFiles = blobs.length;
      const contentBlobs = blobs.filter((item) => !isBoilerplateFile(item.path));
      publishedFilesCount = contentBlobs.length;

      let docCount = 0;
      let codeCount = 0;
      const extCounts = new Map<string, number>();

      for (const blob of contentBlobs) {
        const size = typeof blob.size === 'number' ? blob.size : 0;
        contentSizeBytes += size;
        const ext = getExtension(blob.path);
        if (ext && DOCUMENT_EXTENSIONS[ext]) docCount++;
        if (ext && CODE_EXTENSIONS.has(ext)) codeCount++;
        const extLabel = ext ? ext.toUpperCase() : 'OTRO';
        extCounts.set(extLabel, (extCounts.get(extLabel) ?? 0) + 1);
      }

      isPublication = contentBlobs.length > 0 && contentBlobs.length <= 5 && docCount > 0 && codeCount === 0;

      if (isPublication) {
        const docBlobs = contentBlobs.filter((b) => {
          const ext = getExtension(b.path);
          return Boolean(ext && DOCUMENT_EXTENSIONS[ext]);
        });
        const primaryBlobs = docBlobs.length > 0 ? docBlobs : contentBlobs;
        for (const blob of primaryBlobs.slice(0, 3)) {
          const ext = getExtension(blob.path);
          const fileName = blob.path.split('/').pop() ?? blob.path;
          const kind = DOCUMENT_EXTENSIONS[ext] ?? 'Documento publicado';
          publishedFiles.push({
            name: fileName,
            path: blob.path,
            size: typeof blob.size === 'number' ? blob.size : 0,
            ext: ext.toUpperCase() || 'DOC',
            kind,
            url: `https://github.com/${GITHUB_ORG}/${encodeURIComponent(repo)}/blob/${encodeURIComponent(resolvedBranch)}/${blob.path
              .split('/')
              .map((seg) => encodeURIComponent(seg))
              .join('/')}`,
          });
        }
        publicationLabel = publishedFiles[0]?.kind ?? 'Publicación';
        // When it's a publication, focus the file count on the published document(s)
        publishedFilesCount = primaryBlobs.length;
      }

      const denom = Math.max(1, contentBlobs.length);
      const sortedExts = Array.from(extCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4);

      for (const [ext, count] of sortedExts) {
        extensions.push({
          ext,
          count,
          pct: Math.max(1, Math.round((count / denom) * 100)),
        });
      }
    }

    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
    res.status(200).json({
      repo,
      branch: resolvedBranch,
      commitsCount,
      branchesCount,
      totalFiles,
      publishedFilesCount,
      isPublication,
      publicationLabel,
      publishedFiles,
      contentSizeBytes,
      extensions,
      lastCommit,
      truncated,
      traffic,
    });
  } catch (err) {
    console.error('Error fetching repo stats:', err);
    res.status(500).json({ error: 'Failed to retrieve repository statistics' });
  }
}
