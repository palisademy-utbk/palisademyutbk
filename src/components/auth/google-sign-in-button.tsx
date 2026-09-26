"use client";

import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";

import { startGoogleSignIn } from "@/app/login/actions";

/**
 * Tombol "Masuk dengan Google" (Bagian 5).
 * Memanggil server action agar URL redirect dibangun di server
 * (memakai NEXT_PUBLIC_SITE_URL), bukan dari header browser.
 */

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}

export function GoogleSignInButton({
  next,
  disabled = false,
  label = "Masuk dengan Google",
  size = "md",
  block = true,
}: {
  /** Tujuan setelah login (harus path internal, mis. "/dashboard"). */
  next?: string | null;
  disabled?: boolean;
  label?: string;
  size?: "sm" | "md" | "lg";
  block?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await startGoogleSignIn(next ?? undefined);
      if (result?.error) setError(result.error);
    });
  }

  const sizeClass = size === "lg" ? "btn-lg" : size === "sm" ? "btn-sm" : "";

  return (
    <div className={block ? "d-grid" : undefined}>
      <button
        type="button"
        className={`btn btn-google ${sizeClass}`}
        onClick={handleClick}
        disabled={disabled || isPending}
        aria-busy={isPending}
      >
        {isPending ? (
          <Loader2 size={17} className="btn-spinner pal-spin" aria-hidden="true" />
        ) : (
          <GoogleIcon />
        )}
        {isPending ? "Menghubungkan ke Google..." : label}
      </button>

      {error ? (
        <p className="small text-danger mt-2 mb-0" role="alert">
          {error}
        </p>
      ) : null}

      {disabled ? (
        <p className="small text-muted-pal mt-2 mb-0">
          Login Google belum dapat digunakan. Periksa konfigurasi Supabase pada{" "}
          <code>.env.local</code>.
        </p>
      ) : null}
    </div>
  );
}
