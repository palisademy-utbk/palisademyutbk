import { requireUser } from "@/lib/auth-guard";
import { getNotifications } from "@/services/stats-service";
import { getUserSubscription } from "@/services/subscription-service";
import type { SubscriptionInfo } from "@/types/database";
import type { NotificationItem } from "@/services/stats-service";
import type { CurrentUser } from "@/lib/demo-session";
import type { ProfileRow } from "@/types/database";

/**
 * Mengumpulkan data yang dibutuhkan kerangka halaman login dalam satu panggilan:
 * session + status Premium (dari database) + notifikasi.
 */
export interface ShellData {
  user: CurrentUser;
  profile: ProfileRow;
  subscription: SubscriptionInfo;
  notifications: NotificationItem[];
}

export async function getShellData(currentPath: string): Promise<ShellData> {
  const { user, profile } = await requireUser(currentPath);

  const [subscription, notifications] = await Promise.all([
    getUserSubscription(user.id),
    getNotifications(8),
  ]);

  return {
    user,
    profile: profile as ProfileRow,
    subscription,
    notifications,
  };
}
