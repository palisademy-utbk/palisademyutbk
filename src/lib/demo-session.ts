import { DEMO_PROFILE } from "@/lib/demo-data";
import { isDemoMode } from "@/lib/env";
import type { ProfileRow } from "@/types/database";

/**
 * Identitas demo — HANYA dipakai saat Supabase belum dikonfigurasi supaya
 * pratinjau UI tetap bisa diklik. Bukan sumber kebenaran status Premium.
 */

export interface CurrentUser {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
}

export function getDemoUser(): CurrentUser {
  return {
    id: DEMO_PROFILE.id,
    email: DEMO_PROFILE.email,
    full_name: DEMO_PROFILE.full_name,
    avatar_url: DEMO_PROFILE.avatar_url,
  };
}

export function getDemoProfile(): ProfileRow {
  return {
    id: DEMO_PROFILE.id,
    full_name: DEMO_PROFILE.full_name,
    school: DEMO_PROFILE.school,
    province: DEMO_PROFILE.province,
    avatar_url: DEMO_PROFILE.avatar_url,
    is_complete: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export function demoModeActive(): boolean {
  return isDemoMode;
}
