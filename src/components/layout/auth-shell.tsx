import type { PropsWithChildren, ReactNode } from "react";

import { Footer } from "@/components/layout/footer";
import { UserNavbar } from "@/components/layout/user-navbar";
import type { NotificationItem } from "@/services/stats-service";

/**
 * Kerangka halaman untuk user yang sudah login (Bagian 4).
 * Navbar user (sticky) → konten → footer.
 */
interface AuthShellProps {
  fullName: string | null;
  email: string | null;
  avatarUrl: string | null;
  isPremium: boolean;
  notifications: NotificationItem[];
  currentPath: string;
  /** Konten tambahan di bawah navbar, mis. banner status. */
  banner?: ReactNode;
  children: ReactNode;
}

export function AuthShell({
  fullName,
  email,
  avatarUrl,
  isPremium,
  notifications,
  currentPath,
  banner,
  children,
}: PropsWithChildren<AuthShellProps>) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <UserNavbar
        fullName={fullName}
        email={email}
        avatarUrl={avatarUrl}
        isPremium={isPremium}
        notifications={notifications}
        currentPath={currentPath}
      />
      {banner}
      <main id="konten-utama" className="flex-grow-1 pal-page">
        <div className="pal-container">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
