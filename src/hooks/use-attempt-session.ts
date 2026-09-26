"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { saveAnswersAction } from "@/app/(attempt)/actions";
import { ANSWER_AUTOSAVE_INTERVAL } from "@/lib/constants";
import type { AnswerInput, AnswerLetter, SafeQuestion } from "@/types/database";

/**
 * Sesi pengerjaan soal (Bagian 10.7 & 10.10).
 *
 * - Menyimpan jawaban di state lokal agar UI responsif.
 * - Autosave berkala ke server (indicator "Jawaban tersimpan ✓").
 * - Flush sebelum submit/unload agar tidak ada jawaban yang hilang.
 */

export type SavedState = "idle" | "saving" | "saved" | "error";

export function useAttemptSession({
  attemptId,
  questions,
  initialAnswers = {},
  autosave = true,
  enabled = true,
}: {
  attemptId: string;
  questions: SafeQuestion[];
  initialAnswers?: Record<string, AnswerLetter | null>;
  autosave?: boolean;
  enabled?: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, AnswerLetter | null>>(initialAnswers);
  const [savedState, setSavedState] = useState<SavedState>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const dirtyRef = useRef<Set<string>>(new Set());
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const flush = useCallback(
    async (questionIds?: string[]) => {
      if (!enabledRef.current) return;

      const ids = questionIds ?? Array.from(dirtyRef.current);
      if (ids.length === 0) return;

      const payload: AnswerInput[] = ids.map((id) => ({
        question_id: id,
        selected_answer: answersRef.current[id] ?? null,
      }));

      setSavedState("saving");
      const result = await saveAnswersAction(attemptId, payload);

      if (result.ok) {
        ids.forEach((id) => dirtyRef.current.delete(id));
        setSavedState("saved");
        setLastSavedAt(new Date());
      } else {
        setSavedState("error");
      }
    },
    [attemptId],
  );

  const selectAnswer = useCallback((questionId: string, letter: AnswerLetter | null) => {
    setAnswers((previous) => ({ ...previous, [questionId]: letter }));
    answersRef.current = { ...answersRef.current, [questionId]: letter };
    dirtyRef.current.add(questionId);
  }, []);

  // Autosave berkala
  useEffect(() => {
    if (!autosave || !enabled) return;
    const interval = window.setInterval(() => {
      if (dirtyRef.current.size > 0) void flush();
    }, ANSWER_AUTOSAVE_INTERVAL);
    return () => window.clearInterval(interval);
  }, [autosave, enabled, flush]);

  // Simpan sebelum tab ditutup / navigasi keluar
  useEffect(() => {
    if (!enabled) return;
    const handler = () => {
      if (dirtyRef.current.size === 0) return;
      // sendBeacon tidak bisa dipakai untuk server action; flush cepat saja.
      void flush();
    };
    window.addEventListener("pagehide", handler);
    window.addEventListener("beforeunload", handler);
    return () => {
      window.removeEventListener("pagehide", handler);
      window.removeEventListener("beforeunload", handler);
    };
  }, [enabled, flush]);

  const answeredCount = Object.values(answers).filter((value) => value !== null).length;
  const answeredIndexes = new Set(
    questions
      .map((question, index) => (answers[question.id] ? index : -1))
      .filter((index) => index >= 0),
  );

  return {
    answers,
    answeredCount,
    answeredIndexes,
    savedState,
    lastSavedAt,
    selectAnswer,
    flush,
    pendingCount: dirtyRef.current.size,
  };
}
