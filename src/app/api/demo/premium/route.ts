import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { isDemoMode } from "@/lib/env";
import {
  DEMO_PREMIUM_COOKIE,
  getDemoPremiumOverride,
} from "@/services/subscription-service";

/**
 * Endpoint khusus MODE DEMO (tanpa Supabase) untuk melihat tampilan Premium
 * pada pratinjau UI.
 *
 * TIDAK aktif bila Supabase sudah dikonfigurasi, dan TIDAK pernah mengubah data
 * database — hanya memasang cookie pratinjau yang diabaikan di luar demo mode.
 *
 * GET  /api/demo/premium        → status saat ini
 * POST /api/demo/premium {"on": true|false} → aktif/nonaktifkan tampilan premium
 */
export async function GET() {
  return NextResponse.json({
    demoMode: isDemoMode,
    premium: await getDemoPremiumOverride(),
  });
}

export async function POST(request: Request) {
  if (!isDemoMode) {
    return NextResponse.json(
      { ok: false, message: "Endpoint ini hanya tersedia pada mode demo." },
      { status: 403 },
    );
  }

  let enabled = true;
  try {
    const body = (await request.json()) as { on?: boolean };
    enabled = body.on !== false;
  } catch {
    enabled = true;
  }

  const cookieStore = await cookies();
  if (enabled) {
    cookieStore.set(DEMO_PREMIUM_COOKIE, "1", {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
    });
  } else {
    cookieStore.delete(DEMO_PREMIUM_COOKIE);
  }

  return NextResponse.json({ ok: true, premium: enabled });
}
