import { AlertTriangle, RotateCcw } from "lucide-react";

import { friendlyErrorMessage } from "@/lib/utils";

/**
 * Error state (Bagian 10.16): pesan ramah + tombol Coba Lagi.
 * Tidak pernah menampilkan error teknis mentah ke user.
 */

interface ErrorStateProps {
  error?: unknown;
  title?: string;
  description?: string;
  onRetry?: () => void;
  /** Label tombol alternatif, mis. "Muat ulang soal". */
  retryLabel?: string;
  compact?: boolean;
}

export function ErrorState({
  error,
  title = "Terjadi kesalahan",
  description,
  onRetry,
  retryLabel = "Coba Lagi",
  compact = false,
}: ErrorStateProps) {
  const message = description ?? friendlyErrorMessage(error);

  return (
    <div
      className={`pal-state pal-animate-fade ${compact ? "py-4" : ""}`}
      role="alert"
      aria-live="assertive"
    >
      <span className="pal-state-icon" aria-hidden="true" style={{ color: "#d33b57" }}>
        <AlertTriangle size={26} />
      </span>
      <h2 className="pal-state-title">{title}</h2>
      <p className="pal-state-text">{message}</p>
      {onRetry ? (
        <button type="button" className="btn btn-pal" onClick={onRetry}>
          <RotateCcw size={16} aria-hidden="true" />
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}
