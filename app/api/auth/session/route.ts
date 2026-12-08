import { NextResponse } from 'next/server';
import { getServerSession } from '../../../../lib/server-rbac';

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({
      ok: true,
      authenticated: false,
      user: null,
    });
  }

  return NextResponse.json({
    ok: true,
    authenticated: true,
    user: {
      id: session.sub,
      name: session.nombre,
      usuario: session.usuario,
      role: session.role,
    },
  });
}
