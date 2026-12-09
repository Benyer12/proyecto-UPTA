import {
  escapeSqlLikePattern,
  hasPostgrestFilterInjection,
  hasSqlInjectionPayload,
} from './sql-guard';

export {
  escapeSqlLikePattern,
  hasPostgrestFilterInjection,
  hasSqlInjectionPayload,
  hasSqlInjectionPayload as hasSqlInjectionPattern,
  escapeSqlLikePattern as sanitizeSqlLikeWildcards,
};

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function safeParseJson<T = Record<string, unknown>>(
  req: Request,
  maxBytes = 65536,
): Promise<{ ok: true; data: T } | { ok: false; status: 400 | 413; error: string }> {
  try {
    const contentLength = Number(req.headers.get('content-length') || 0);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: 'El cuerpo de la solicitud supera el tamaño máximo permitido.',
      };
    }

    const raw = await req.text();
    if (Buffer.byteLength(raw, 'utf8') > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: 'El cuerpo de la solicitud supera el tamaño máximo permitido.',
      };
    }

    if (!raw.trim()) {
      return { ok: false, status: 400, error: 'Cuerpo JSON vacío.' };
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: 'Se esperaba un objeto JSON válido.' };
    }

    return { ok: true, data: parsed as T };
  } catch {
    return { ok: false, status: 400, error: 'JSON malformado o inválido.' };
  }
}

export function stripControlAndHtml(input: unknown, maxLen: number): string {
  if (input === null || input === undefined) return '';
  const str = String(input)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return str.slice(0, maxLen);
}

export interface ValidatedLoginInput {
  usuario: string;
  contrasena: string;
}

export function validateLoginInput(body: Record<string, unknown>): ValidationResult<ValidatedLoginInput> {
  const rawUsuario = body.usuario ?? body.username;
  const usuario = stripControlAndHtml(rawUsuario, 64);
  const contrasena =
    typeof body.contrasena === 'string'
      ? body.contrasena
      : typeof body.password === 'string'
        ? body.password
        : '';

  if (
    usuario.length < 2 ||
    usuario.length > 64 ||
    /\s/.test(usuario) ||
    /[%*]/.test(usuario) ||
    hasSqlInjectionPayload(rawUsuario) ||
    hasSqlInjectionPayload(usuario) ||
    hasPostgrestFilterInjection(usuario)
  ) {
    return {
      ok: false,
      error: 'El nombre de usuario contiene caracteres no permitidos o formato inválido.',
    };
  }

  if (contrasena.length < 1 || contrasena.length > 128) {
    return {
      ok: false,
      error: 'La contraseña debe tener entre 1 y 128 caracteres.',
    };
  }

  return { ok: true, data: { usuario, contrasena } };
}

export interface ValidatedRegisterInput {
  nombre: string;
  correo: string;
  usuario: string;
  contrasena: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_.-]+$/;

export function validateRegisterInput(
  body: Record<string, unknown>,
): ValidationResult<ValidatedRegisterInput> {
  const rawNombre = body.nombre ?? body.name;
  const rawCorreo = body.correo ?? body.email;
  const rawUsuario = body.usuario ?? body.username;
  const nombre = stripControlAndHtml(rawNombre, 80);
  const correo = stripControlAndHtml(rawCorreo, 120).toLowerCase();
  const usuario = stripControlAndHtml(rawUsuario, 32);
  const contrasena =
    typeof body.contrasena === 'string'
      ? body.contrasena
      : typeof body.password === 'string'
        ? body.password
        : '';

  if (
    nombre.length < 2 ||
    nombre.length > 80 ||
    hasSqlInjectionPayload(rawNombre) ||
    hasSqlInjectionPayload(nombre) ||
    hasPostgrestFilterInjection(nombre)
  ) {
    return { ok: false, error: 'El nombre debe tener entre 2 y 80 caracteres válidos.' };
  }

  if (
    !EMAIL_REGEX.test(correo) ||
    correo.length > 120 ||
    correo.includes('%') ||
    hasSqlInjectionPayload(rawCorreo) ||
    hasSqlInjectionPayload(correo) ||
    hasPostgrestFilterInjection(correo)
  ) {
    return { ok: false, error: 'Ingresa un correo electrónico válido.' };
  }

  if (
    usuario.length < 3 ||
    usuario.length > 32 ||
    !USERNAME_REGEX.test(usuario) ||
    hasSqlInjectionPayload(rawUsuario) ||
    hasSqlInjectionPayload(usuario) ||
    hasPostgrestFilterInjection(usuario)
  ) {
    return {
      ok: false,
      error: 'El usuario debe tener 3 a 32 caracteres (solo letras, números, ., _ o -).',
    };
  }

  if (contrasena.length < 6 || contrasena.length > 128) {
    return { ok: false, error: 'La contraseña debe tener entre 6 y 128 caracteres.' };
  }

  return { ok: true, data: { nombre, correo, usuario, contrasena } };
}

export interface ValidatedSystemConfigInput {
  localDbEnabled?: boolean;
  designMode?: 'original' | 'eco';
}

export function validateSystemConfigInput(
  body: Record<string, unknown>,
): ValidationResult<ValidatedSystemConfigInput> {
  const out: ValidatedSystemConfigInput = {};

  if (body.localDbEnabled !== undefined) {
    if (typeof body.localDbEnabled !== 'boolean') {
      return { ok: false, error: 'El parámetro localDbEnabled debe ser booleano.' };
    }
    out.localDbEnabled = body.localDbEnabled;
  }

  if (body.designMode !== undefined) {
    if (body.designMode !== 'original' && body.designMode !== 'eco') {
      return { ok: false, error: 'El modo visual debe ser "original" o "eco".' };
    }
    out.designMode = body.designMode;
  }

  if (out.localDbEnabled === undefined && out.designMode === undefined) {
    return { ok: false, error: 'Debes indicar al menos un parámetro de configuración válido.' };
  }

  return { ok: true, data: out };
}

export interface ValidatedMinijuegoPostInput {
  userId: string;
  minijuegoId: string;
  puntaje: number;
  detalleExtra: number;
  duracionSegundos: number;
  modo: string;
}

const USER_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
const MINIJUEGO_ID_REGEX = /^[a-z0-9-]{1,40}$/;

export function validateMinijuegoPostInput(
  body: Record<string, unknown>,
): ValidationResult<ValidatedMinijuegoPostInput> {
  const userId = stripControlAndHtml(body.userId, 64);
  const minijuegoId = stripControlAndHtml(body.minijuegoId, 40).toLowerCase();
  const modo = stripControlAndHtml(body.modo ?? 'arcade', 32) || 'arcade';

  if (
    !USER_ID_REGEX.test(userId) ||
    hasSqlInjectionPayload(body.userId) ||
    hasPostgrestFilterInjection(userId)
  ) {
    return { ok: false, error: 'Identificador de usuario inválido.' };
  }
  if (
    !MINIJUEGO_ID_REGEX.test(minijuegoId) ||
    hasSqlInjectionPayload(body.minijuegoId) ||
    hasPostgrestFilterInjection(minijuegoId)
  ) {
    return { ok: false, error: 'Identificador de minijuego inválido.' };
  }
  if (hasSqlInjectionPayload(body.modo) || hasPostgrestFilterInjection(modo)) {
    return { ok: false, error: 'Modo de minijuego inválido.' };
  }

  const puntajeRaw = Number(body.puntaje ?? 0);
  const detalleRaw = Number(body.detalleExtra ?? 0);
  const duracionRaw = Number(body.duracionSegundos ?? 0);

  if (
    !Number.isFinite(puntajeRaw) ||
    puntajeRaw < 0 ||
    puntajeRaw > 1_000_000 ||
    !Number.isFinite(detalleRaw) ||
    detalleRaw < 0 ||
    detalleRaw > 100_000 ||
    !Number.isFinite(duracionRaw) ||
    duracionRaw < 0 ||
    duracionRaw > 14_400
  ) {
    return {
      ok: false,
      error: 'Valores numéricos del minijuego fuera del rango permitido.',
    };
  }

  return {
    ok: true,
    data: {
      userId,
      minijuegoId,
      puntaje: Math.floor(puntajeRaw),
      detalleExtra: Math.floor(detalleRaw),
      duracionSegundos: Math.floor(duracionRaw),
      modo,
    },
  };
}

export interface ValidatedProgressActionInput {
  userId: string;
  nivelId: number;
  completado: boolean;
  estrellas: number;
  combustible?: number;
}

export function validateProgressActionInput(input: {
  userId: unknown;
  nivelId: unknown;
  completado: unknown;
  estrellas: unknown;
  combustible?: unknown;
}): ValidationResult<ValidatedProgressActionInput> {
  const userId = stripControlAndHtml(input.userId, 64);
  if (
    !USER_ID_REGEX.test(userId) ||
    hasSqlInjectionPayload(input.userId) ||
    hasPostgrestFilterInjection(userId)
  ) {
    return { ok: false, error: 'Identificador de usuario inválido.' };
  }

  const nivelId = Number(input.nivelId);
  if (!Number.isInteger(nivelId) || nivelId < 1 || nivelId > 100) {
    return { ok: false, error: 'Identificador de nivel fuera de rango.' };
  }

  if (typeof input.completado !== 'boolean') {
    return { ok: false, error: 'El estado completado debe ser booleano.' };
  }

  const estrellasNum = Number(input.estrellas);
  if (!Number.isFinite(estrellasNum) || estrellasNum < 0 || estrellasNum > 7) {
    return { ok: false, error: 'Cantidad de estrellas fuera de rango (0..7).' };
  }

  let combustible: number | undefined;
  if (input.combustible !== undefined) {
    const fuelNum = Number(input.combustible);
    if (!Number.isFinite(fuelNum) || fuelNum < 0 || fuelNum > 25) {
      return { ok: false, error: 'Valor de combustible fuera de rango (0..25).' };
    }
    combustible = Math.floor(fuelNum);
  }

  return {
    ok: true,
    data: {
      userId,
      nivelId,
      completado: input.completado,
      estrellas: Math.floor(estrellasNum),
      combustible,
    },
  };
}

export interface SanitizedEstudianteReporte {
  id?: string;
  nombre: string;
  usuario: string;
  correo?: string;
  nivelesCompletados: number;
  estrellasTotales: number;
  ultimaSesion: string | null;
}

export interface SanitizedTutorIaBody {
  action: string;
  planeta: 'Numérix' | 'Letralia' | 'Naturae';
  nivelActual: number;
  esCorrecta: boolean;
  rachaAciertos: number;
  aciertos: number;
  totalPreguntas: number;
  estudianteNombre?: string;
  preguntaActual?: string;
  respuestaEstudiante?: string;
  respuestaCorrecta?: string;
  consultaLibre?: string;
  modeloPreferido?: string;
  evitarTextos: string[];
  tutorNombre: string;
  totalNiveles: number;
  estudianteObjetivoId: string | null;
  estudiantes: SanitizedEstudianteReporte[];
}

export function sanitizeTutorIaBody(body: Record<string, unknown>): SanitizedTutorIaBody {
  const action = stripControlAndHtml(body.action ?? '', 48);
  const planetaRaw = stripControlAndHtml(body.planeta ?? 'Numérix', 24);
  const planeta: 'Numérix' | 'Letralia' | 'Naturae' =
    planetaRaw === 'Letralia' || planetaRaw === 'Naturae' ? planetaRaw : 'Numérix';

  const nivelRaw = Math.floor(Number(body.nivelActual) || 1);
  const nivelActual = Math.max(1, Math.min(6, nivelRaw));

  const rachaAciertos = Math.max(0, Math.min(500, Math.floor(Number(body.rachaAciertos) || 0)));
  const aciertos = Math.max(0, Math.min(500, Math.floor(Number(body.aciertos) || 0)));
  const totalPreguntas = Math.max(1, Math.min(500, Math.floor(Number(body.totalPreguntas) || 1)));
  const totalNiveles = Math.max(1, Math.min(100, Math.floor(Number(body.totalNiveles) || 12)));

  const evitarTextos = Array.isArray(body.evitarTextos)
    ? body.evitarTextos
        .slice(0, 40)
        .map((x) => stripControlAndHtml(x, 240))
        .filter(Boolean)
    : [];

  const rawEstudiantes = Array.isArray(body.estudiantes) ? body.estudiantes.slice(0, 200) : [];
  const estudiantes: SanitizedEstudianteReporte[] = rawEstudiantes
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((e) => ({
      id: typeof e.id === 'string' || typeof e.id === 'number' ? stripControlAndHtml(e.id, 64) : undefined,
      nombre: stripControlAndHtml(e.nombre ?? 'Estudiante', 80) || 'Estudiante',
      usuario: stripControlAndHtml(e.usuario ?? '', 48),
      correo: typeof e.correo === 'string' ? stripControlAndHtml(e.correo, 120) : undefined,
      nivelesCompletados: Math.max(0, Math.min(100, Math.floor(Number(e.nivelesCompletados) || 0))),
      estrellasTotales: Math.max(0, Math.min(1000, Math.floor(Number(e.estrellasTotales) || 0))),
      ultimaSesion: typeof e.ultimaSesion === 'string' ? stripControlAndHtml(e.ultimaSesion, 48) : null,
    }));

  const rawObjetivo = typeof body.estudianteObjetivoId === 'string' ? stripControlAndHtml(body.estudianteObjetivoId, 64) : '';
  const safeObjetivo =
    rawObjetivo &&
    rawObjetivo !== 'all' &&
    !hasSqlInjectionPayload(rawObjetivo) &&
    !hasPostgrestFilterInjection(rawObjetivo)
      ? rawObjetivo
      : null;
  const estudianteObjetivoId = safeObjetivo;

  const estudianteNombre = body.estudianteNombre !== undefined ? stripControlAndHtml(body.estudianteNombre, 80) : undefined;
  const preguntaActual = body.preguntaActual !== undefined ? stripControlAndHtml(body.preguntaActual, 600) : undefined;
  const respuestaEstudiante = body.respuestaEstudiante !== undefined ? stripControlAndHtml(body.respuestaEstudiante, 600) : undefined;
  const respuestaCorrecta = body.respuestaCorrecta !== undefined ? stripControlAndHtml(body.respuestaCorrecta, 600) : undefined;
  const consultaLibre = body.consultaLibre !== undefined ? stripControlAndHtml(body.consultaLibre, 600) : undefined;
  const rawModeloPreferido = body.modeloPreferido !== undefined ? stripControlAndHtml(body.modeloPreferido, 64) : undefined;
  const modeloPreferido =
    rawModeloPreferido &&
    !hasSqlInjectionPayload(rawModeloPreferido) &&
    !hasPostgrestFilterInjection(rawModeloPreferido)
      ? rawModeloPreferido
      : undefined;

  return {
    action,
    planeta,
    nivelActual,
    esCorrecta: Boolean(body.esCorrecta),
    rachaAciertos,
    aciertos,
    totalPreguntas,
    estudianteNombre: estudianteNombre || undefined,
    preguntaActual: preguntaActual || undefined,
    respuestaEstudiante: respuestaEstudiante || undefined,
    respuestaCorrecta: respuestaCorrecta || undefined,
    consultaLibre: consultaLibre || undefined,
    modeloPreferido: modeloPreferido || undefined,
    evitarTextos,
    tutorNombre: stripControlAndHtml(body.tutorNombre ?? 'Docente', 80) || 'Docente',
    totalNiveles,
    estudianteObjetivoId,
    estudiantes,
  };
}
