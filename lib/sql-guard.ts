const SQL_INJECTION_PATTERNS: readonly RegExp[] = [
  /\u0000/,
  /--|\/\*|\*\//,
  /(?:'|"|`)\s*(?:or|and)\s+(?:'?\d+'?\s*=\s*'?\d+'?|'[^']*'\s*=\s*'[^']*'|true|false)\b/i,
  /\bor\s+(?:\d+\s*=\s*\d+|true)\s*(?:--|$)/i,
  /\bunion\s+(?:all\s+)?select\b/i,
  /;\s*(?:select|drop|delete|update|insert|alter|truncate|create|grant|revoke|exec|execute)\b/i,
  /\b(?:pg_sleep|sleep|benchmark)\s*\(/i,
  /\bwaitfor\s+delay\b/i,
  /\b(?:xp_cmdshell|load_file)\b|\binto\s+(?:outfile|dumpfile)\b/i,
  /\b(?:information_schema|pg_catalog|sqlite_master|sqlite_temp_master)\b/i,
];

const POSTGREST_FILTER_INJECTION_PATTERN =
  /(?:,(?:or|and)\s*\(|\.(?:eq|neq|gt|lt|gte|lte|like|ilike|is|in)\.)/i;

const SAFE_IDENTIFIER_REGEX = /^[a-z_][a-z0-9_]*$/;

export function hasSqlInjectionPayload(value: unknown): boolean {
  if (typeof value !== 'string' || !value) return false;
  return SQL_INJECTION_PATTERNS.some((pattern) => pattern.test(value));
}

export function hasPostgrestFilterInjection(value: unknown): boolean {
  if (typeof value !== 'string' || !value) return false;
  return POSTGREST_FILTER_INJECTION_PATTERN.test(value);
}

export function escapeSqlLikePattern(value: string): string {
  return String(value).replace(/[\\%_]/g, '\\$&');
}

export function assertSafeSqlIdentifier(
  name: string,
  allowlist: ReadonlySet<string>,
  context = 'SQL',
): string {
  if (
    typeof name !== 'string' ||
    !SAFE_IDENTIFIER_REGEX.test(name) ||
    !allowlist.has(name)
  ) {
    throw new Error(`Identificador SQL no permitido en ${context}: "${String(name)}"`);
  }
  return name;
}

export function assertSafeSqlUpdateClauses(
  clauses: readonly string[],
  allowlist: ReadonlySet<string>,
): void {
  if (!Array.isArray(clauses) || clauses.length === 0) {
    throw new Error('La sentencia UPDATE debe incluir al menos una columna permitida.');
  }
  for (const clause of clauses) {
    if (
      typeof clause !== 'string' ||
      !allowlist.has(clause) ||
      !clause.endsWith('= ?')
    ) {
      throw new Error(`Cláusula UPDATE no permitida: "${String(clause)}"`);
    }
  }
}

export function buildParameterizedInClause<T>(
  values: readonly T[],
  maxItems = 500,
): { placeholders: string; params: T[] } {
  const limit = Math.max(0, Math.floor(maxItems));
  const safeParams = Array.isArray(values) ? values.slice(0, limit) : [];
  const placeholders = safeParams.map(() => '?').join(', ');
  return { placeholders, params: safeParams };
}

export function assertParameterizedSql(
  sql: string,
  params: readonly unknown[] = [],
): void {
  if (typeof sql !== 'string' || !sql.trim()) {
    throw new Error('Sentencia SQL vacía o inválida.');
  }
  if (/--|\/\*|\*\//.test(sql) || sql.includes(';')) {
    throw new Error('Sentencia SQL rechazada por contener comentarios o múltiples sentencias.');
  }
  let placeholderCount = 0;
  for (let i = 0; i < sql.length; i++) {
    if (sql[i] === '?') placeholderCount++;
  }
  if (placeholderCount !== params.length) {
    throw new Error(
      `Discrepancia de parámetros SQL: esperados ${placeholderCount}, recibidos ${params.length}.`,
    );
  }
}
