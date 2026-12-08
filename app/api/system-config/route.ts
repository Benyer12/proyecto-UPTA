import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { requireRole } from '../../../lib/server-rbac';
import { safeParseJson, validateSystemConfigInput } from '../../../lib/server-validation';

export interface SystemConfigPayload {
  localDbEnabled: boolean;
  modeName: 'PLUS' | 'CLOUD_ONLY';
  designMode: 'original' | 'eco';
  updatedAt: string | null;
  updatedBy: string;
}

const CONFIG_PATH = path.join(process.cwd(), 'data', 'system-config.json');

const DEFAULT_CONFIG: SystemConfigPayload = {
  localDbEnabled: true,
  modeName: 'PLUS',
  designMode: 'original',
  updatedAt: null,
  updatedBy: 'system',
};

let memorySystemConfig: SystemConfigPayload | null = null;

async function readSystemConfig(): Promise<SystemConfigPayload> {
  if (memorySystemConfig) {
    return memorySystemConfig;
  }
  try {
    const raw = await fs.readFile(CONFIG_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SystemConfigPayload>;
    const localDbEnabled = parsed.localDbEnabled !== false;
    const designMode = parsed.designMode === 'eco' ? 'eco' : 'original';
    const loaded: SystemConfigPayload = {
      localDbEnabled,
      modeName: localDbEnabled ? 'PLUS' : 'CLOUD_ONLY',
      designMode,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
      updatedBy: typeof parsed.updatedBy === 'string' && parsed.updatedBy ? parsed.updatedBy : 'system',
    };
    memorySystemConfig = loaded;
    return loaded;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function GET() {
  const config = await readSystemConfig();
  return NextResponse.json({
    ok: true,
    config,
  });
}

export async function POST(req: Request) {
  try {
    const auth = await requireRole(['admin']);
    if (!auth.ok) {
      return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    const parsedBody = await safeParseJson<Record<string, unknown>>(req, 8192);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { ok: false, error: parsedBody.error },
        { status: parsedBody.status },
      );
    }

    const validated = validateSystemConfigInput(parsedBody.data);
    if (!validated.ok) {
      return NextResponse.json({ ok: false, error: validated.error }, { status: 400 });
    }

    const prev = await readSystemConfig();
    const localDbEnabled =
      validated.data.localDbEnabled !== undefined
        ? validated.data.localDbEnabled
        : prev.localDbEnabled;
    const designMode: 'original' | 'eco' =
      validated.data.designMode !== undefined ? validated.data.designMode : prev.designMode;

    const config: SystemConfigPayload = {
      localDbEnabled,
      modeName: localDbEnabled ? 'PLUS' : 'CLOUD_ONLY',
      designMode,
      updatedAt: new Date().toISOString(),
      updatedBy: auth.session.nombre || 'Administrador',
    };

    memorySystemConfig = config;

    let persistedOnDisk = false;
    try {
      await fs.mkdir(path.dirname(CONFIG_PATH), { recursive: true });
      await fs.writeFile(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');
      persistedOnDisk = true;
    } catch {
      persistedOnDisk = false;
    }

    return NextResponse.json({
      ok: true,
      persistedOnDisk,
      config,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Error guardando configuración del sistema.',
      },
      { status: 500 },
    );
  }
}
