"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Timer berbasis waktu SERVER (Bagian 10.10 — WAJIB robust).
 *
 * Sisa waktu dihitung dari `startedAt` (nilai started_at dari database) +
 * `totalSeconds` (time_limit × 60), bukan dari penghitung JS yang dimulai saat
 * komponen dimount. Akibatnya:
 *  - refresh browser → sisa waktu tetap benar;
 *  - tab di-background → tidak terjadi "waktu melambat";
 *  - jam client yang melenceng dikoreksi lewat `serverNow`.
 *
 * `onExpire` dipanggil SEKALI saat waktu habis → dipakai untuk auto submit.
 */

interface UseCountdownOptions {
  startedAt: string | Date;
  totalSeconds: number;
  /** Waktu server saat data diambil (ms epoch). Dipakai mengoreksi jam client. */
  serverNow?: number;
  /** Sisa waktu hasil hitungan server (detik) — lebih akurat bila tersedia. */
  initialRemainingSeconds?: number;
  onExpire?: () => void;
  enabled?: boolean;
}

export function useCountdown({
  startedAt,
  totalSeconds,
  serverNow,
  initialRemainingSeconds,
  onExpire,
  enabled = true,
}: UseCountdownOptions) {
  const startMs = new Date(startedAt).getTime();
  const referenceNow = serverNow ?? Date.now();
  /** Selisih jam client terhadap jam server (positif bila client lebih cepat). */
  const clockOffset = useRef<number>(Date.now() - referenceNow);

  const computeRemaining = useCallback(() => {
    if (typeof initialRemainingSeconds === "number" && initialRemainingSeconds >= 0) {
      // Hitung maju dari nilai server agar tetap akurat setelah mount.
      const elapsedSinceFetch = (Date.now() - clockOffset.current - referenceNow) / 1000;
      return Math.max(0, Math.round(initialRemainingSeconds - elapsedSinceFetch));
    }
    const correctedNow = Date.now() - clockOffset.current;
    const elapsed = (correctedNow - startMs) / 1000;
    return Math.max(0, Math.round(totalSeconds - elapsed));
  }, [initialRemainingSeconds, referenceNow, startMs, totalSeconds]);

  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    enabled ? computeRemaining() : totalSeconds,
  );

  const expiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (!enabled) return;

    expiredRef.current = false;
    setRemainingSeconds(computeRemaining());

    const interval = window.setInterval(() => {
      const next = computeRemaining();
      setRemainingSeconds(next);

      if (next <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        window.clearInterval(interval);
        onExpireRef.current?.();
      }
    }, 1000);

    // Koreksi ulang saat tab kembali terlihat (menghindari drift panjang).
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        const next = computeRemaining();
        setRemainingSeconds(next);
        if (next <= 0 && !expiredRef.current) {
          expiredRef.current = true;
          onExpireRef.current?.();
        }
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [computeRemaining, enabled]);

  return {
    remainingSeconds,
    totalSeconds,
    isExpired: remainingSeconds <= 0,
    isTimeUp: remainingSeconds <= 0 && enabled,
  };
}
