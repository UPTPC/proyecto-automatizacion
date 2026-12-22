import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

interface CssRule {
  selectors: string[];
  declarations: Record<string, string>;
}

interface ParsedCss {
  rules: CssRule[];
  variables: Map<string, string>;
}

function findRepoRoot(): string {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 6; i += 1) {
    if (existsSync(path.join(dir, 'package.json')) && existsSync(path.join(dir, 'olimpiadas'))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return process.cwd();
}

const ROOT_DIR = findRepoRoot();

function readRepoFile(relPath: string): string {
  return readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function readRepoBuffer(relPath: string): Buffer {
  return readFileSync(path.join(ROOT_DIR, relPath));
}

function walkFiles(relDir: string, ext: string, ignoreSubdirs: string[] = []): string[] {
  const absDir = path.join(ROOT_DIR, relDir);
  if (!existsSync(absDir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(absDir, { withFileTypes: true })) {
    const childRel = path.posix.join(relDir, entry.name);
    if (entry.isDirectory()) {
      if (ignoreSubdirs.includes(childRel)) continue;
      results.push(...walkFiles(childRel, ext, ignoreSubdirs));
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      results.push(childRel);
    }
  }
  return results.sort();
}

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function normalizeSelector(selector: string): string {
  return selector.replace(/\s+/g, ' ').trim();
}

function splitSelectorList(selectorRaw: string): string[] {
  const out: string[] = [];
  let current = '';
  let parenDepth = 0;
  let bracketDepth = 0;
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < selectorRaw.length; i += 1) {
    const ch = selectorRaw[i]!;
    if (quote) {
      current += ch;
      if (ch === quote && selectorRaw[i - 1] !== '\\') {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === '(') {
      parenDepth += 1;
      current += ch;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      current += ch;
    } else if (ch === '[') {
      bracketDepth += 1;
      current += ch;
    } else if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      current += ch;
    } else if (ch === ',' && parenDepth === 0 && bracketDepth === 0) {
      const normalized = normalizeSelector(current);
      if (normalized) out.push(normalized);
      current = '';
    } else {
      current += ch;
    }
  }

  const tail = normalizeSelector(current);
  if (tail) out.push(tail);
  return out;
}

function splitTopLevelDeclarations(blockBody: string): Record<string, string> {
  const declarations: Record<string, string> = {};
  const chunks: string[] = [];
  let current = '';
  let parenDepth = 0;
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < blockBody.length; i += 1) {
    const ch = blockBody[i]!;
    if (quote) {
      current += ch;
      if (ch === quote && blockBody[i - 1] !== '\\') {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === '(') {
      parenDepth += 1;
      current += ch;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      current += ch;
    } else if (ch === ';' && parenDepth === 0) {
      chunks.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) chunks.push(current);

  for (const chunk of chunks) {
    const colonIdx = chunk.indexOf(':');
    if (colonIdx === -1) continue;
    const prop = chunk.slice(0, colonIdx).trim().toLowerCase();
    const val = chunk.slice(colonIdx + 1).trim();
    if (prop) {
      declarations[prop] = val;
    }
  }
  return declarations;
}

function parseCss(cssText: string): ParsedCss {
  const clean = stripCssComments(cssText);
  const rules: CssRule[] = [];
  const variables = new Map<string, string>();

  let i = 0;
  while (i < clean.length) {
    const openBrace = clean.indexOf('{', i);
    if (openBrace === -1) break;

    const header = clean.slice(i, openBrace).trim();
    let depth = 1;
    let cursor = openBrace + 1;
    let quote: '"' | "'" | null = null;

    while (cursor < clean.length && depth > 0) {
      const ch = clean[cursor]!;
      if (quote) {
        if (ch === quote && clean[cursor - 1] !== '\\') {
          quote = null;
        }
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '{') {
        depth += 1;
      } else if (ch === '}') {
        depth -= 1;
      }
      cursor += 1;
    }

    const body = clean.slice(openBrace + 1, cursor - 1);
    i = cursor;

    if (!header || header.startsWith('@')) {
      continue;
    }

    const selectors = splitSelectorList(header);
    const declarations = splitTopLevelDeclarations(body);
    rules.push({ selectors, declarations });

    if (selectors.includes(':root') || selectors.includes('[data-bs-theme="dark"]')) {
      for (const [prop, val] of Object.entries(declarations)) {
        if (prop.startsWith('--')) {
          variables.set(prop, val);
        }
      }
    }
  }

  return { rules, variables };
}

function resolveCssValue(rawValue: string, vars: Map<string, string>, depth = 0): string {
  const stripped = rawValue.replace(/\s*!important\s*$/i, '').trim();
  if (depth > 10) return stripped;
  return stripped.replace(/var\(\s*(--[a-zA-Z0-9_-]+)\s*(?:,\s*([^)]+))?\)/g, (_m, varName: string, fallback?: string) => {
    const resolved = vars.get(varName);
    if (resolved !== undefined) {
      return resolveCssValue(resolved, vars, depth + 1);
    }
    return fallback ? resolveCssValue(fallback, vars, depth + 1) : '';
  });
}

function getMergedRuleDeclarations(parsed: ParsedCss, selector: string): Record<string, string> {
  const target = normalizeSelector(selector);
  const merged: Record<string, string> = {};
  for (const rule of parsed.rules) {
    if (rule.selectors.includes(target)) {
      Object.assign(merged, rule.declarations);
    }
  }
  return merged;
}

function hasRuleSelector(parsed: ParsedCss, selector: string): boolean {
  const target = normalizeSelector(selector);
  return parsed.rules.some((rule) => rule.selectors.includes(target));
}

function parseHexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    const r = parseInt(clean[0]! + clean[0]!, 16);
    const g = parseInt(clean[1]! + clean[1]!, 16);
    const b = parseInt(clean[2]! + clean[2]!, 16);
    return [r, g, b];
  }
  if (clean.length === 6 || clean.length === 8) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return [r, g, b];
  }
  throw new Error(`Invalid hex color: ${hex}`);
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
  );
}

function resolveColorToHex(expr: string, vars: Map<string, string>, backdropHex: string): string {
  const resolved = resolveCssValue(expr, vars).trim();
  const hexMatch = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(resolved);
  if (hexMatch) {
    const [r, g, b] = parseHexToRgb(resolved);
    return rgbToHex(r, g, b);
  }
  const rgbaMatch = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(resolved);
  if (rgbaMatch) {
    const r = Number(rgbaMatch[1]);
    const g = Number(rgbaMatch[2]);
    const b = Number(rgbaMatch[3]);
    const alpha = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1;
    const [br, bg, bb] = parseHexToRgb(backdropHex);
    return rgbToHex(
      r * alpha + br * (1 - alpha),
      g * alpha + bg * (1 - alpha),
      b * alpha + bb * (1 - alpha)
    );
  }
  throw new Error(`Unsupported color expression "${resolved}" (from "${expr}")`);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexToRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function extractGradientHexStops(bgExpr: string, vars: Map<string, string>): string[] {
  const resolved = resolveCssValue(bgExpr, vars);
  const matches = resolved.match(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g) ?? [];
  return matches.map((hex) => {
    const [r, g, b] = parseHexToRgb(hex);
    return rgbToHex(r, g, b);
  });
}

function extractBalancedElementBlocks(html: string, startRegex: RegExp): Array<{ openTag: string; innerHtml: string; fullHtml: string }> {
  const blocks: Array<{ openTag: string; innerHtml: string; fullHtml: string }> = [];
  const flags = startRegex.flags.includes('g') ? startRegex.flags : `${startRegex.flags}g`;
  const re = new RegExp(startRegex.source, flags);

  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    const openTag = match[0];
    const tagName = match[1];
    if (!tagName) continue;

    const startIdx = match.index;
    const openEndIdx = startIdx + openTag.length;
    const tagTokenRe = new RegExp(`<(\/?)(${tagName})\\b[^>]*>`, 'gi');
    tagTokenRe.lastIndex = openEndIdx;

    let depth = 1;
    let closeStart = html.length;
    let closeEnd = html.length;
    let token: RegExpExecArray | null;

    while ((token = tagTokenRe.exec(html)) !== null) {
      if (token[1] === '/') {
        depth -= 1;
        if (depth === 0) {
          closeStart = token.index;
          closeEnd = token.index + token[0].length;
          break;
        }
      } else {
        depth += 1;
      }
    }

    blocks.push({
      openTag,
      innerHtml: html.slice(openEndIdx, closeStart),
      fullHtml: html.slice(startIdx, closeEnd),
    });
  }

  return blocks;
}

const DARK_HTML_ENTRYPOINTS = [
  'olimpiadas/index.html',
  'olimpiadas/admin/index.html',
  'olimpiadas/competencias/index.html',
  'olimpiadas/admin/competencias/index.html',
];

const LIGHT_HTML_ENTRYPOINTS = [
  'index.html',
  'lista.html',
  'lista/index.html',
];

describe('HTML theme configuration & light/dark separation', () => {
  it('all 4 dark-themed HTML entrypoints declare data-bs-theme="dark" on <html> and load cyberpunk.css', () => {
    for (const relPath of DARK_HTML_ENTRYPOINTS) {
      const html = readRepoFile(relPath);
      const htmlTagMatch = /<html\b[^>]*>/i.exec(html);
      assert.ok(htmlTagMatch, `${relPath} must have an <html> opening tag`);
      assert.match(
        htmlTagMatch[0],
        /\bdata-bs-theme\s*=\s*["']dark["']/i,
        `${relPath} must declare data-bs-theme="dark" on <html>`
      );
      assert.match(
        html,
        /<link\b[^>]*href=["'][^"']*cyberpunk\.css["']/i,
        `${relPath} must load cyberpunk.css`
      );
    }
  });

  it('dist/ counterparts of dark-themed HTML entrypoints (when dist/ exists) declare data-bs-theme="dark"', () => {
    if (!existsSync(path.join(ROOT_DIR, 'dist'))) {
      return;
    }
    for (const relPath of DARK_HTML_ENTRYPOINTS) {
      const distRelPath = path.posix.join('dist', relPath);
      assert.ok(existsSync(path.join(ROOT_DIR, distRelPath)), `Missing built file: ${distRelPath}`);
      const html = readRepoFile(distRelPath);
      const htmlTagMatch = /<html\b[^>]*>/i.exec(html);
      assert.ok(htmlTagMatch, `${distRelPath} must have an <html> opening tag`);
      assert.match(
        htmlTagMatch[0],
        /\bdata-bs-theme\s*=\s*["']dark["']/i,
        `${distRelPath} must declare data-bs-theme="dark" on <html>`
      );
    }
  });

  it('light-themed root/catalog entrypoints do NOT load cyberpunk.css and lista.html === lista/index.html byte-for-byte', () => {
    for (const relPath of LIGHT_HTML_ENTRYPOINTS) {
      const html = readRepoFile(relPath);
      const htmlTagMatch = /<html\b[^>]*>/i.exec(html);
      assert.ok(htmlTagMatch, `${relPath} must have an <html> opening tag`);
      assert.doesNotMatch(
        htmlTagMatch[0],
        /\bdata-bs-theme\s*=\s*["']dark["']/i,
        `${relPath} must remain light-themed (must not set data-bs-theme="dark")`
      );
      assert.doesNotMatch(
        html,
        /cyberpunk\.css/i,
        `${relPath} must NOT load cyberpunk.css`
      );
      assert.match(
        html,
        /<link\b[^>]*href=["'][^"']*\/olimpiadas\/styles\.css["']/i,
        `${relPath} should load /olimpiadas/styles.css`
      );
    }

    const listaMain = readRepoBuffer('lista.html');
    const listaIndex = readRepoBuffer('lista/index.html');
    assert.equal(
      Buffer.compare(listaMain, listaIndex),
      0,
      'lista.html and lista/index.html must be byte-for-byte identical'
    );
  });
});

describe('olimpiadas/cyberpunk.css Bootstrap 5.3 dark tokens & selector overrides', () => {
  const cyberpunkRaw = readRepoFile('olimpiadas/cyberpunk.css');
  const cyberCss = parseCss(cyberpunkRaw);

  it('defines required Bootstrap 5.3 dark CSS variables', () => {
    const requiredVars = [
      '--bs-body-bg',
      '--bs-body-color',
      '--bs-tertiary-bg',
      '--bs-secondary-bg',
      '--bs-secondary-bg-subtle',
      '--bs-btn-close-white-filter',
    ];
    for (const varName of requiredVars) {
      const val = cyberCss.variables.get(varName);
      assert.ok(val && val.length > 0, `olimpiadas/cyberpunk.css must define ${varName}`);
    }
  });

  it('defines explicit dark overrides for all guarded selectors', () => {
    const requiredSelectors = [
      '.form-control:disabled',
      '.form-select:disabled',
      '.table-active',
      '.table-warning',
      '.bg-body-tertiary',
      '.bg-secondary-subtle',
      '.alert-secondary',
      '.alert-dark',
      '.uptpc-badge-updated',
      '.tm-row',
      '.ia-floating-widget',
      '.card',
      '.progress',
      '.btn-link',
      '.btn-close',
    ];

    for (const sel of requiredSelectors) {
      assert.ok(
        hasRuleSelector(cyberCss, sel),
        `olimpiadas/cyberpunk.css must define an explicit rule for ${sel}`
      );
    }

    // Bootstrap 5.3 stripes tables via --bs-table-striped-bg & --bs-table-striped-color on .table
    const tableRule = getMergedRuleDeclarations(cyberCss, '.table');
    const hasStripedOverride =
      hasRuleSelector(cyberCss, '.table-striped') ||
      (Boolean(tableRule['--bs-table-striped-bg']) && Boolean(tableRule['--bs-table-striped-color']));
    assert.ok(
      hasStripedOverride,
      'olimpiadas/cyberpunk.css must override .table-striped (via .table-striped or .table --bs-table-striped-* tokens)'
    );
  });

  it('protects dark ink #0f172a on bright backgrounds instead of blindly turning all .text-dark white', () => {
    // Ensure there is no un-scoped blanket `.text-dark { color: ... }` rule
    for (const rule of cyberCss.rules) {
      if (rule.selectors.includes('.text-dark') && rule.declarations['color']) {
        assert.fail(
          `Found un-scoped blanket .text-dark rule setting color: ${rule.declarations['color']}`
        );
      }
    }

    const protectedSelectors = [
      '.bg-warning',
      '.bg-info',
      '.badge.bg-warning',
      '.badge.bg-info',
      '.btn-info.text-dark',
      '.btn-warning.text-dark',
      '.badge.text-dark[style*="background"]',
    ];

    for (const sel of protectedSelectors) {
      const decls = getMergedRuleDeclarations(cyberCss, sel);
      assert.ok(
        decls['color'],
        `Selector ${sel} must have an explicit color declaration in cyberpunk.css`
      );
      const hex = resolveColorToHex(decls['color'], cyberCss.variables, '#ffc107');
      assert.equal(
        hex,
        '#0f172a',
        `Selector ${sel} must protect dark ink #0f172a (found ${decls['color']} -> ${hex})`
      );
    }
  });
});

describe('WCAG 2.1 contrast ratios (>= 4.5) parsed from cyberpunk.css & styles.css', () => {
  const cyberCss = parseCss(readRepoFile('olimpiadas/cyberpunk.css'));
  const lightCss = parseCss(readRepoFile('olimpiadas/styles.css'));

  function assertContrast(label: string, fgExpr: string, bgExpr: string, css: ParsedCss, backdropHex: string, minRatio = 4.5) {
    const bgHex = resolveColorToHex(bgExpr, css.variables, backdropHex);
    const fgHex = resolveColorToHex(fgExpr, css.variables, bgHex);
    const ratio = contrastRatio(fgHex, bgHex);
    assert.ok(
      ratio >= minRatio,
      `${label}: contrast(${fgHex} on ${bgHex}) = ${ratio.toFixed(2)} < ${minRatio}`
    );
  }

  it('meets WCAG AA (>= 4.5) for dark theme body, muted/secondary text, and list groups', () => {
    const bodyBg = cyberCss.variables.get('--bs-body-bg');
    const bodyFg = cyberCss.variables.get('--bs-body-color');
    const tertiaryBg = cyberCss.variables.get('--bs-tertiary-bg');
    const secondaryBg = cyberCss.variables.get('--bs-secondary-bg');
    const secondaryFg = cyberCss.variables.get('--bs-secondary-color');
    const textMuted = cyberCss.variables.get('--text-muted');
    assert.ok(bodyBg && bodyFg && tertiaryBg && secondaryBg && secondaryFg && textMuted);

    assertContrast('dark --bs-body-color on --bs-body-bg', bodyFg, bodyBg, cyberCss, '#050711');
    assertContrast('dark --text-main on --bg-dark', 'var(--text-main)', 'var(--bg-dark)', cyberCss, '#050711');
    assertContrast('dark --text-muted on --bs-body-bg', textMuted, bodyBg, cyberCss, '#050711');
    assertContrast('dark --text-muted on --bs-tertiary-bg', textMuted, tertiaryBg, cyberCss, '#050711');
    assertContrast('dark --bs-secondary-color on --bs-tertiary-bg', secondaryFg, tertiaryBg, cyberCss, '#050711');
    assertContrast('dark --bs-secondary-color on --bs-secondary-bg', secondaryFg, secondaryBg, cyberCss, '#050711');

    const listItem = getMergedRuleDeclarations(cyberCss, '.list-group-item');
    const listItemMuted = getMergedRuleDeclarations(cyberCss, '.list-group-item .text-muted');
    assert.ok(listItem['color'] && listItem['background-color'] && listItemMuted['color']);
    assertContrast('dark .list-group-item', listItem['color'], listItem['background-color'], cyberCss, '#050711');
    assertContrast('dark .list-group-item .text-muted', listItemMuted['color'], listItem['background-color'], cyberCss, '#050711');
  });

  it('meets WCAG AA (>= 4.5) for disabled and enabled inputs/selects in cyberpunk.css', () => {
    const bodyBgHex = resolveColorToHex('var(--bs-body-bg)', cyberCss.variables, '#050711');
    const tertiaryBgHex = resolveColorToHex('var(--bs-tertiary-bg)', cyberCss.variables, '#050711');

    for (const sel of ['.form-control:disabled', '.form-select:disabled']) {
      const decls = getMergedRuleDeclarations(cyberCss, sel);
      assert.ok(decls['color'] && decls['background-color'], `${sel} must define color and background-color`);
      assertContrast(`${sel} over body bg`, decls['color'], decls['background-color'], cyberCss, bodyBgHex);
      assertContrast(`${sel} over tertiary bg`, decls['color'], decls['background-color'], cyberCss, tertiaryBgHex);
    }

    const disabledPlaceholder = getMergedRuleDeclarations(cyberCss, '.form-control:disabled::placeholder');
    const disabledInput = getMergedRuleDeclarations(cyberCss, '.form-control:disabled');
    assert.ok(disabledPlaceholder['color'] && disabledInput['background-color']);
    const disabledBgOverBody = resolveColorToHex(disabledInput['background-color'], cyberCss.variables, bodyBgHex);
    assertContrast('disabled placeholder', disabledPlaceholder['color'], disabledBgOverBody, cyberCss, bodyBgHex);

    const enabledControl = getMergedRuleDeclarations(cyberCss, '.form-control');
    const enabledSelect = getMergedRuleDeclarations(cyberCss, '.form-select');
    assert.ok(enabledControl['color'] && enabledControl['background-color']);
    assert.ok(enabledSelect['color'] && enabledSelect['background-color']);
    assertContrast('.form-control', enabledControl['color'], enabledControl['background-color'], cyberCss, bodyBgHex);
    assertContrast('.form-select', enabledSelect['color'], enabledSelect['background-color'], cyberCss, bodyBgHex);

    for (const optSel of ['.form-select optgroup', '.form-select option', '.form-select option:checked']) {
      const optDecls = getMergedRuleDeclarations(cyberCss, optSel);
      assert.ok(optDecls['color'] && optDecls['background-color'], `${optSel} must define color and background-color`);
      assertContrast(optSel, optDecls['color'], optDecls['background-color'], cyberCss, '#ffffff');
    }
  });

  it('meets WCAG AA (>= 4.5) for .btn-dark gradient stops (#0369a1 and #7928ca) vs text color', () => {
    const btnDark = getMergedRuleDeclarations(cyberCss, '.btn-dark');
    assert.ok(btnDark['background'] && btnDark['color'], '.btn-dark must define background and color');
    const stops = extractGradientHexStops(btnDark['background'], cyberCss.variables);
    assert.ok(stops.includes('#0369a1'), `.btn-dark gradient must include #0369a1 (got ${stops.join(', ')})`);
    assert.ok(stops.includes('#7928ca'), `.btn-dark gradient must include #7928ca (got ${stops.join(', ')})`);
    for (const stop of stops) {
      assertContrast(`.btn-dark gradient stop ${stop}`, btnDark['color'], stop, cyberCss, stop);
    }
  });

  it('meets WCAG AA (>= 4.5) for .uptpc-badge-updated and .rubric-points-badge in both light and dark themes', () => {
    const lightUpdated = getMergedRuleDeclarations(lightCss, '.uptpc-badge-updated');
    const darkUpdated = getMergedRuleDeclarations(cyberCss, '.uptpc-badge-updated');
    assert.ok(lightUpdated['color'] && lightUpdated['background-color']);
    assert.ok(darkUpdated['color'] && darkUpdated['background-color']);
    assertContrast('light .uptpc-badge-updated', lightUpdated['color'], lightUpdated['background-color'], lightCss, '#ffffff');
    assertContrast('dark .uptpc-badge-updated', darkUpdated['color'], darkUpdated['background-color'], cyberCss, '#050711');

    const lightRubricBadge = getMergedRuleDeclarations(lightCss, '.rubric-points-badge');
    const darkRubricBadge = getMergedRuleDeclarations(cyberCss, '.rubric-points-badge');
    assert.ok(lightRubricBadge['color'] && lightRubricBadge['background-color']);
    assert.ok(darkRubricBadge['color'] && darkRubricBadge['background-color']);
    assertContrast('light .rubric-points-badge', lightRubricBadge['color'], lightRubricBadge['background-color'], lightCss, '#ffffff');
    assertContrast('dark .rubric-points-badge', darkRubricBadge['color'], darkRubricBadge['background-color'], cyberCss, '#0f172a');
  });

  it('meets WCAG AA (>= 4.5) for .bg-*-subtle pairs, .alert-* variants, and .bg-warning/.bg-info with #0f172a', () => {
    const bodyBgHex = resolveColorToHex('var(--bs-body-bg)', cyberCss.variables, '#050711');

    for (const token of ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'dark']) {
      const fgVar = `--bs-${token}-text-emphasis`;
      const bgVar = `--bs-${token}-bg-subtle`;
      const fg = cyberCss.variables.get(fgVar);
      const bg = cyberCss.variables.get(bgVar);
      assert.ok(fg && bg, `cyberpunk.css must define ${fgVar} and ${bgVar}`);
      assertContrast(`token ${fgVar} on ${bgVar}`, fg, bg, cyberCss, bodyBgHex);
    }

    for (const subtleSel of [
      '.bg-dark-subtle',
      '.bg-secondary-subtle',
      '.bg-danger-subtle',
      '.bg-primary-subtle',
      '.bg-success-subtle',
      '.bg-info-subtle',
      '.bg-warning-subtle',
      '.badge.bg-warning-subtle.text-dark',
    ]) {
      const decls = getMergedRuleDeclarations(cyberCss, subtleSel);
      const bgExpr =
        decls['background-color'] ??
        (subtleSel.includes('warning-subtle')
          ? getMergedRuleDeclarations(cyberCss, '.bg-warning-subtle')['background-color']
          : undefined);
      assert.ok(decls['color'] && bgExpr, `${subtleSel} must resolve color and background-color`);
      assertContrast(subtleSel, decls['color'], bgExpr, cyberCss, bodyBgHex);
    }

    for (const alertSel of [
      '.alert-secondary',
      '.alert-dark',
      '.alert-info',
      '.alert-danger',
      '.alert-warning',
      '.alert-success',
    ]) {
      const decls = getMergedRuleDeclarations(cyberCss, alertSel);
      const bgExpr = decls['background'] ?? decls['background-color'];
      assert.ok(decls['color'] && bgExpr, `${alertSel} must define color and background`);
      assertContrast(alertSel, decls['color'], bgExpr, cyberCss, bodyBgHex);
    }

    // Bootstrap 5.3 default --bs-warning (#ffc107) and --bs-info (#0dcaf0) with protected #0f172a ink
    const bsWarningHex = cyberCss.variables.get('--bs-warning') ?? '#ffc107';
    const bsInfoHex = cyberCss.variables.get('--bs-info') ?? '#0dcaf0';
    const warningInk = getMergedRuleDeclarations(cyberCss, '.bg-warning')['color'];
    const infoInk = getMergedRuleDeclarations(cyberCss, '.bg-info')['color'];
    assert.ok(warningInk && infoInk);
    assertContrast('.bg-warning ink vs Bootstrap --bs-warning', warningInk, bsWarningHex, cyberCss, '#050711');
    assertContrast('.bg-info ink vs Bootstrap --bs-info', infoInk, bsInfoHex, cyberCss, '#050711');
  });

  it('meets WCAG AA (>= 4.5) for light theme body and rubric cards in styles.css', () => {
    const bodyBg = lightCss.variables.get('--bs-body-bg');
    const bodyFg = lightCss.variables.get('--bs-body-color');
    const secFg = lightCss.variables.get('--bs-secondary-color');
    assert.ok(bodyBg && bodyFg && secFg);
    assertContrast('light --bs-body-color on --bs-body-bg', bodyFg, bodyBg, lightCss, '#ffffff');
    assertContrast('light --bs-secondary-color on --bs-body-bg', secFg, bodyBg, lightCss, '#ffffff');

    const rubricItem = getMergedRuleDeclarations(lightCss, '#rubrics-list .list-group-item');
    const rubricTitle = getMergedRuleDeclarations(lightCss, '#rubrics-list .rubric-item-title');
    const rubricDesc = getMergedRuleDeclarations(lightCss, '#rubrics-list .rubric-item-desc');
    assert.ok(rubricItem['background-color'] && rubricTitle['color'] && rubricDesc['color']);
    assertContrast('light rubric title', rubricTitle['color'], rubricItem['background-color'], lightCss, '#ffffff');
    assertContrast('light rubric desc', rubricDesc['color'], rubricItem['background-color'], lightCss, '#ffffff');
  });
});

describe('Static HTML & TypeScript client contrast regression scan', () => {
  const htmlFiles = [
    ...LIGHT_HTML_ENTRYPOINTS,
    ...walkFiles('olimpiadas', '.html', ['olimpiadas/assets']),
  ];
  const clientTsFiles = walkFiles('olimpiadas/client', '.ts');
  const allClientAndHtmlFiles = [...htmlFiles, ...clientTsFiles];

  it('contains no banned legacy light-only classes or #EEF2FF inline styles', () => {
    for (const relPath of allClientAndHtmlFiles) {
      const content = readRepoFile(relPath);
      assert.doesNotMatch(
        content,
        /\bbg-body-tertiary\b/,
        `${relPath} must not use bg-body-tertiary`
      );
      assert.doesNotMatch(
        content,
        /\bbg-indigo-subtle\b/,
        `${relPath} must not use bg-indigo-subtle`
      );
      assert.doesNotMatch(
        content,
        /background-color\s*:\s*#eef2ff/i,
        `${relPath} must not inline background-color:#EEF2FF (use .uptpc-badge-updated instead)`
      );
    }
  });

  it('ensures every badge with bg-info or bg-warning includes text-dark (unless using text-bg-*)', () => {
    for (const relPath of allClientAndHtmlFiles) {
      const content = readRepoFile(relPath);
      const classAttrRe = /class\s*=\s*(["'])([\s\S]*?)\1/g;
      let match: RegExpExecArray | null;
      while ((match = classAttrRe.exec(content)) !== null) {
        const rawClass = match[2] ?? '';
        const tokens = rawClass
          .replace(/\$\{[^}]*\}/g, ' ')
          .split(/\s+/)
          .filter(Boolean);

        if (tokens.includes('badge') && (tokens.includes('bg-info') || tokens.includes('bg-warning'))) {
          const hasDarkText = tokens.includes('text-dark');
          const usesTextBg = tokens.some((t) => t.startsWith('text-bg-'));
          assert.ok(
            hasDarkText || usesTextBg,
            `${relPath}: badge "${rawClass}" using bg-info/bg-warning must include text-dark or text-bg-*`
          );
        }
      }
    }
  });

  it('ensures every bg-secondary-subtle usage pairs with text-secondary or text-secondary-emphasis', () => {
    for (const relPath of allClientAndHtmlFiles) {
      const content = readRepoFile(relPath);
      const classAttrRe = /class\s*=\s*(["'])([\s\S]*?)\1/g;
      let match: RegExpExecArray | null;
      while ((match = classAttrRe.exec(content)) !== null) {
        const rawClass = match[2] ?? '';
        const tokens = rawClass
          .replace(/\$\{[^}]*\}/g, ' ')
          .split(/\s+/)
          .filter(Boolean);

        if (tokens.includes('bg-secondary-subtle')) {
          assert.ok(
            tokens.includes('text-secondary') || tokens.includes('text-secondary-emphasis'),
            `${relPath}: element "${rawClass}" using bg-secondary-subtle must include text-secondary or text-secondary-emphasis`
          );
        }
      }

      const classListAddRe = /\.classList\.add\(([^)]+)\)/g;
      while ((match = classListAddRe.exec(content)) !== null) {
        const args = match[1] ?? '';
        if (args.includes('bg-secondary-subtle')) {
          assert.ok(
            args.includes('text-secondary') || args.includes('text-secondary-emphasis'),
            `${relPath}: classList.add(${args}) with bg-secondary-subtle must include text-secondary or text-secondary-emphasis`
          );
        }
      }
    }
  });

  it('ensures every .cyber-portal-card contains .card-inner-content', () => {
    let totalCardsFound = 0;
    for (const relPath of allClientAndHtmlFiles) {
      const content = readRepoFile(relPath);
      const cards = extractBalancedElementBlocks(
        content,
        /<([a-zA-Z0-9]+)\b[^>]*\bclass\s*=\s*(["'])[^"']*\bcyber-portal-card\b[^"']*\2[^>]*>/g
      );
      for (const card of cards) {
        totalCardsFound += 1;
        assert.match(
          card.innerHtml,
          /\bclass\s*=\s*(["'])[^"']*\bcard-inner-content\b[^"']*\1/,
          `${relPath}: .cyber-portal-card (${card.openTag}) must contain .card-inner-content`
        );
      }
    }
    assert.ok(totalCardsFound >= 4, `Expected at least 4 .cyber-portal-card elements, found ${totalCardsFound}`);
  });

  it('ensures no modal-header in dark HTML pages has a bare btn-close without btn-close-white (unless bg-warning/bg-info)', () => {
    for (const relPath of DARK_HTML_ENTRYPOINTS) {
      const html = readRepoFile(relPath);
      const headers = extractBalancedElementBlocks(
        html,
        /<([a-zA-Z0-9]+)\b[^>]*\bclass\s*=\s*(["'])[^"']*\bmodal-header\b[^"']*\2[^>]*>/g
      );

      for (const header of headers) {
        const headerClassMatch = /\bclass\s*=\s*(["'])([\s\S]*?)\1/i.exec(header.openTag);
        const headerClasses = (headerClassMatch?.[2] ?? '').split(/\s+/).filter(Boolean);
        const isLightHeader = headerClasses.includes('bg-warning') || headerClasses.includes('bg-info');

        const closeBtnRe = /<button\b[^>]*\bclass\s*=\s*(["'])([^"']*\bbtn-close\b[^"']*)\1[^>]*>/gi;
        let btnMatch: RegExpExecArray | null;
        while ((btnMatch = closeBtnRe.exec(header.fullHtml)) !== null) {
          const btnClasses = (btnMatch[2] ?? '').split(/\s+/).filter(Boolean);
          if (!isLightHeader) {
            assert.ok(
              btnClasses.includes('btn-close-white'),
              `${relPath}: modal-header "${headerClasses.join(' ')}" has bare .btn-close without btn-close-white`
            );
          }
        }
      }
    }
  });
});
