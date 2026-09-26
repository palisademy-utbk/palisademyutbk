import {
  Brain,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  BookOpenText,
  Calculator,
  Crown,
  GraduationCap,
  Lightbulb,
  Languages,
  Medal,
  Ruler,
  Sparkles,
  Target,
  Flame,
  Trophy,
  type LucideIcon,
} from "lucide-react";

/**
 * Peta nama ikon (disimpan di kolom `icon` pada database) → komponen Lucide.
 * Menyimpan NAMA ikon di DB membuat admin panel nanti bisa memilih ikon
 * tanpa mengubah kode frontend.
 */
const ICON_MAP: Record<string, LucideIcon> = {
  Brain,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  BookOpenText,
  Calculator,
  Crown,
  GraduationCap,
  Lightbulb,
  Languages,
  Medal,
  Ruler,
  Sparkles,
  Target,
  Flame,
  Trophy,
};

export const DEFAULT_ICON: LucideIcon = BookOpen;

export function getLucideIcon(name?: string | null): LucideIcon {
  if (!name) return DEFAULT_ICON;
  return ICON_MAP[name] ?? DEFAULT_ICON;
}

export type { LucideIcon };
