// NUEVO: Motor compartido de parseo y validación de CSV y respuestas cortas para ejercicios de IA
import type { CtfCsvValidationReport, CtfValidationRules } from './competenciasTypes.js';

export const DEFAULT_CSV_VALIDATION_RULES: Required<CtfValidationRules> = {
  acceptSemicolon: true,
  hasHeader: 'auto',
  caseSensitive: false,
  ignoreAccents: true,
  trimAndCollapseSpaces: true,
  strictOrder: true,
  numericTolerance: 0,
};

export function normalizeCsvValidationRules(raw?: CtfValidationRules | null): Required<CtfValidationRules> {
  const src = raw && typeof raw === 'object' ? raw : {};
  const tol = Number(src.numericTolerance ?? 0);
  const hasHeader =
    src.hasHeader === 'required' || src.hasHeader === 'none' || src.hasHeader === 'auto'
      ? src.hasHeader
      : 'auto';

  return {
    acceptSemicolon: src.acceptSemicolon !== false,
    hasHeader,
    caseSensitive: src.caseSensitive === true,
    ignoreAccents: src.ignoreAccents !== false,
    trimAndCollapseSpaces: src.trimAndCollapseSpaces !== false,
    strictOrder: src.strictOrder !== false,
    numericTolerance: Number.isFinite(tol) && tol >= 0 ? tol : 0,
  };
}

/**
 * Counts delimiter occurrences outside double-quoted strings in sample lines.
 */
export function detectCsvDelimiter(rawCsv: string, acceptSemicolon = true): ',' | ';' | '\t' {
  const sampleLines = rawCsv
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0)
    .slice(0, 5);

  const candidates: Array<',' | ';' | '\t'> = acceptSemicolon ? [',', ';', '\t'] : [','];
  if (candidates.length === 1) return ',';

  let bestDelimiter: ',' | ';' | '\t' = ',';
  let bestScore = -1;

  for (const delim of candidates) {
    const counts = sampleLines.map((line) => {
      let inQuotes = false;
      let count = 0;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i]!;
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === delim && !inQuotes) {
          count++;
        }
      }
      return count;
    });
    const nonZero = counts.filter((c) => c > 0);
    if (nonZero.length === 0) continue;
    const consistent = nonZero.every((c) => c === nonZero[0]);
    const score = (consistent ? 1000 : 0) + nonZero.reduce((a, b) => a + b, 0);
    if (score > bestScore) {
      bestScore = score;
      bestDelimiter = delim;
    }
  }

  return bestDelimiter;
}

/**
 * Parses an RFC-4180 CSV/TSV string (supports BOM, quotes, multiline quoted fields, and trailing blank lines).
 */
export function parseDelimitedCsv(
  rawCsv: string,
  options?: { acceptSemicolon?: boolean }
): { delimiter: ',' | ';' | '\t'; rows: string[][] } {
  const clean = String(rawCsv ?? '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');

  if (!clean.trim()) {
    return { delimiter: ',', rows: [] };
  }

  const delimiter = detectCsvDelimiter(clean, options?.acceptSemicolon !== false);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) {
        rows.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell);
  if (row.some((c) => c.trim() !== '')) {
    rows.push(row);
  }

  return { delimiter, rows };
}

/**
 * Serializes 2D string rows into RFC-4180 UTF-8 CSV.
 */
export function serializeCsvRows(rows: string[][]): string {
  return (
    rows
      .map((r) =>
        r
          .map((cell) => {
            const text = String(cell ?? '');
            return /[",\r\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
          })
          .join(',')
      )
      .join('\n') + '\n'
  );
}

function normalizeCellValue(raw: string, rules: Required<CtfValidationRules>): string {
  let out = String(raw ?? '');
  if (rules.trimAndCollapseSpaces) {
    out = out.trim().replace(/\s+/g, ' ');
  }
  if (rules.ignoreAccents) {
    out = out.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  if (!rules.caseSensitive) {
    out = out.toLowerCase();
  }
  return out;
}

function normalizeRowCells(row: string[], rules: Required<CtfValidationRules>): string[] {
  return row.map((c) => normalizeCellValue(c, rules));
}

function rowKey(cells: string[]): string {
  return cells.join('\u0001');
}

function looksLikeHeaderRow(row: string[], expectedHeaderRow: string[]): boolean {
  if (row.length !== expectedHeaderRow.length) return false;
  const cleanLabel = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[_\s-]+/g, ' ');
  const normA = row.map(cleanLabel);
  const normB = expectedHeaderRow.map(cleanLabel);
  if (normA.every((v, idx) => v === normB[idx])) return true;

  // Accept common Spanish header synonyms (must match full label to avoid stripping data rows like "Zona Norte")
  const headerExactRegex =
    /^(id|id registro|ticket id|item|item num|codigo|codigo solicitud|cod|rif|rif codigo|cedula|dni|documento|nombre|nombre completo|razon social|telefono|telefono normalizado|correo|correo limpio|email|fecha|fecha iso|estado|zona|turno|total|total registros|cantidad|descripcion|estante|categoria|nombre categoria|nombre categoria estandar|responsable|sede|ordenes|ordenes completadas)$/i;
  const hits = normA.filter((label) => headerExactRegex.test(label)).length;
  return hits >= Math.max(2, Math.ceil(row.length / 2));
}

/**
 * Validates a student-submitted CSV against the ground-truth expected CSV using configurable rules.
 * Never reveals ground-truth values on rejection; gives actionable structural diagnostics instead.
 */
export function validateSubmittedCsv(params: {
  expectedCsv: string;
  submittedCsv: string;
  rules?: CtfValidationRules | null;
}): CtfCsvValidationReport {
  const rules = normalizeCsvValidationRules(params.rules);
  const expectedParsed = parseDelimitedCsv(params.expectedCsv, { acceptSemicolon: true });
  const submittedParsed = parseDelimitedCsv(params.submittedCsv, { acceptSemicolon: rules.acceptSemicolon });

  const expectedAll = expectedParsed.rows;
  const submittedAll = submittedParsed.rows;

  if (expectedAll.length === 0) {
    return {
      accepted: false,
      message: 'El ejercicio aún no tiene un CSV esperado configurado por el administrador.',
      expectedRows: 0,
      submittedRows: submittedAll.length,
      expectedCols: 0,
      submittedCols: submittedAll[0]?.length ?? 0,
      errorsSample: [],
    };
  }

  const expectedCols = expectedAll[0]!.length;

  if (submittedAll.length === 0) {
    return {
      accepted: false,
      message: 'El archivo CSV enviado está vacío o no contiene filas legibles.',
      expectedRows: expectedAll.length,
      submittedRows: 0,
      expectedCols,
      submittedCols: 0,
      errorsSample: ['Archivo vacío'],
    };
  }

  // Determine expected data slice vs header row
  let expectedHeader: string[] | null = null;
  let expectedData: string[][] = expectedAll;
  let submittedData: string[][] = submittedAll;

  if (rules.hasHeader === 'required') {
    expectedHeader = expectedAll[0]!;
    expectedData = expectedAll.slice(1);
    const subHeader = submittedAll[0]!;
    if (subHeader.length !== expectedCols || !looksLikeHeaderRow(subHeader, expectedHeader)) {
      return {
        accepted: false,
        message: `La primera fila debe contener los encabezados esperados (${expectedCols} columnas).`,
        expectedRows: expectedData.length,
        submittedRows: submittedAll.length,
        expectedCols,
        submittedCols: subHeader.length,
        errorsSample: ['Encabezado requerido ausente o distinto en la fila 1.'],
      };
    }
    submittedData = submittedAll.slice(1);
  } else if (rules.hasHeader === 'auto' && expectedAll.length >= 2) {
    expectedHeader = expectedAll[0]!;
    expectedData = expectedAll.slice(1);
    const firstSub = submittedAll[0]!;
    if (
      submittedAll.length === expectedData.length + 1 ||
      looksLikeHeaderRow(firstSub, expectedHeader)
    ) {
      submittedData = submittedAll.slice(1);
    }
  }

  // Structural column check across submitted rows
  for (let i = 0; i < submittedData.length; i++) {
    const row = submittedData[i]!;
    if (row.length !== expectedCols) {
      return {
        accepted: false,
        message: `Error de estructura en la fila #${i + 1}: se esperaban ${expectedCols} columna(s) pero se detectaron ${row.length}. Verifica el delimitador (, o ;).`,
        expectedRows: expectedData.length,
        submittedRows: submittedData.length,
        expectedCols,
        submittedCols: row.length,
        errorsSample: [`Fila #${i + 1}: ${row.length} columnas recibidas (esperadas: ${expectedCols}).`],
      };
    }
  }

  if (submittedData.length !== expectedData.length) {
    return {
      accepted: false,
      message: `Cantidad de registros incorrecta: se esperaban ${expectedData.length} filas de datos y enviaste ${submittedData.length}.`,
      expectedRows: expectedData.length,
      submittedRows: submittedData.length,
      expectedCols,
      submittedCols: expectedCols,
      errorsSample: [`Filas recibidas: ${submittedData.length} / esperadas: ${expectedData.length}.`],
    };
  }

  const normExpected = expectedData.map((r) => normalizeRowCells(r, rules));
  const normSubmitted = submittedData.map((r) => normalizeRowCells(r, rules));

  // Build multiset to check content parity independent of row ordering
  const expectedCounts = new Map<string, number>();
  for (const r of normExpected) {
    const k = rowKey(r);
    expectedCounts.set(k, (expectedCounts.get(k) ?? 0) + 1);
  }

  const remainingCounts = new Map(expectedCounts);
  let multisetMatch = true;
  const contentErrors: string[] = [];

  for (let i = 0; i < normSubmitted.length; i++) {
    const k = rowKey(normSubmitted[i]!);
    const left = remainingCounts.get(k) ?? 0;
    if (left > 0) {
      remainingCounts.set(k, left - 1);
    } else {
      multisetMatch = false;
      if (contentErrors.length < 3) {
        const preview = submittedData[i]!.map((c) => c.trim()).join(' | ').slice(0, 70);
        contentErrors.push(`Fila #${i + 1} con datos o formato incorrecto ("${preview}").`);
      }
    }
  }

  if (!rules.strictOrder) {
    if (multisetMatch) {
      return {
        accepted: true,
        message: `✅ ¡Archivo CSV validado correctamente! (${expectedData.length} registros verificados).`,
        expectedRows: expectedData.length,
        submittedRows: submittedData.length,
        expectedCols,
        submittedCols: expectedCols,
        errorsSample: [],
      };
    }
    return {
      accepted: false,
      message: `Se detectaron registros con formato o valores incorrectos (${contentErrors[0] || 'revisa las columnas solicitadas'}).`,
      expectedRows: expectedData.length,
      submittedRows: submittedData.length,
      expectedCols,
      submittedCols: expectedCols,
      errorsSample: contentErrors,
    };
  }

  // Strict row-by-row order comparison
  const orderMismatches: string[] = [];
  for (let i = 0; i < normExpected.length; i++) {
    const expRow = normExpected[i]!;
    const subRow = normSubmitted[i]!;
    for (let col = 0; col < expectedCols; col++) {
      if (expRow[col] !== subRow[col]) {
        const rawPreview = (submittedData[i]![col] || '').trim().slice(0, 50);
        orderMismatches.push(
          `Discrepancia en fila #${i + 1}, columna ${col + 1} (valor recibido: "${rawPreview}").`
        );
        break;
      }
    }
    if (orderMismatches.length >= 3) break;
  }

  if (orderMismatches.length === 0) {
    return {
      accepted: true,
      message: `✅ ¡Excelente! Archivo CSV 100% validado (${expectedData.length} filas x ${expectedCols} columnas en orden exacto).`,
      expectedRows: expectedData.length,
      submittedRows: submittedData.length,
      expectedCols,
      submittedCols: expectedCols,
      errorsSample: [],
    };
  }

  if (multisetMatch) {
    return {
      accepted: false,
      message: `Los registros y columnas son correctos, pero el orden de las filas no coincide (primera diferencia en fila #${orderMismatches[0]?.match(/#(\d+)/)?.[1] || '1'}). Revisa el criterio de ordenamiento solicitado.`,
      expectedRows: expectedData.length,
      submittedRows: submittedData.length,
      expectedCols,
      submittedCols: expectedCols,
      errorsSample: orderMismatches,
    };
  }

  return {
    accepted: false,
    message: `Datos rechazados: revisa el formato, limpieza y orden solicitados. ${orderMismatches[0] || ''}`,
    expectedRows: expectedData.length,
    submittedRows: submittedData.length,
    expectedCols,
    submittedCols: expectedCols,
    errorsSample: contentErrors.length > 0 ? contentErrors : orderMismatches,
  };
}

/**
 * Evaluates short-text or numeric answers for AI summary exercises (supports numeric tolerance & comma decimals).
 */
export function evaluateShortAnswer(params: {
  submitted: string;
  expected: string;
  altExpected?: string;
  rules?: CtfValidationRules | null;
}): boolean {
  const rules = normalizeCsvValidationRules(params.rules);
  const subRaw = String(params.submitted ?? '').trim();
  if (!subRaw) return false;

  const candidates = [params.expected, params.altExpected]
    .map((v) => String(v ?? '').trim())
    .filter(Boolean);

  for (const expRaw of candidates) {
    const subNorm = normalizeCellValue(subRaw, rules);
    const expNorm = normalizeCellValue(expRaw, rules);
    if (subNorm === expNorm) return true;

    const subNum = Number(subRaw.replace(/\s+/g, '').replace(',', '.'));
    const expNum = Number(expRaw.replace(/\s+/g, '').replace(',', '.'));
    if (Number.isFinite(subNum) && Number.isFinite(expNum)) {
      if (Math.abs(subNum - expNum) <= rules.numericTolerance + 1e-9) {
        return true;
      }
    }
  }
  return false;
}
