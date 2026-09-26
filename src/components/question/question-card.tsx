import { Bookmark, Lightbulb } from "lucide-react";

import { OptionCard } from "@/components/question/option-card";
import { DIFFICULTY_LABEL } from "@/lib/constants";
import type { AnswerLetter, Difficulty, SafeQuestion } from "@/types/database";

/**
 * QuestionCard (Bagian 10.7 & 10.18): pertanyaan + opsi A–E.
 * Nyaman dibaca di mobile tanpa horizontal scrolling.
 */

interface QuestionCardProps {
  question: SafeQuestion;
  groupName: string;
  selected: AnswerLetter | null;
  onSelect: (letter: AnswerLetter) => void;
  revealed?: boolean;
  correctAnswer?: AnswerLetter | null;
  disabled?: boolean;
  bookmarked?: boolean;
  onToggleBookmark?: () => void;
}

export function QuestionCard({
  question,
  groupName,
  selected,
  onSelect,
  revealed = false,
  correctAnswer = null,
  disabled = false,
  bookmarked = false,
  onToggleBookmark,
}: QuestionCardProps) {
  return (
    <fieldset className="border-0 p-0 m-0" disabled={disabled}>
      <legend className="visually-hidden">Soal nomor {question.question_order}</legend>

      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <span className="pal-badge pal-badge--soft">
          {DIFFICULTY_LABEL[question.difficulty as Difficulty]}
        </span>
        {question.tags && question.tags.length > 0 ? (
          question.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="pal-badge pal-badge--soft">
              {tag}
            </span>
          ))
        ) : null}
        {onToggleBookmark ? (
          <button
            type="button"
            className="pal-icon-button ms-auto"
            style={{ width: 34, height: 34 }}
            onClick={onToggleBookmark}
            aria-pressed={bookmarked}
            aria-label={bookmarked ? "Hapus bookmark soal" : "Tandai soal untuk dipelajari ulang"}
            title={bookmarked ? "Hapus bookmark" : "Tandai soal"}
          >
            <Bookmark
              size={15}
              aria-hidden="true"
              fill={bookmarked ? "currentColor" : "none"}
              color={bookmarked ? "#6C4BF4" : undefined}
            />
          </button>
        ) : null}
      </div>

      <p className="pal-question-text mb-4">{question.question_text}</p>

      <div className="d-grid gap-2" role="radiogroup" aria-label={`Pilihan jawaban soal ${question.question_order}`}>
        {question.options.map((option) => (
          <OptionCard
            key={option.letter}
            option={option}
            name={groupName}
            selected={selected === option.letter}
            onSelect={onSelect}
            revealed={revealed}
            isCorrect={revealed && correctAnswer === option.letter}
            isUserChoice={revealed && selected === option.letter}
            disabled={disabled}
          />
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Kotak pembahasan + cara cepat (Bagian 10.8).
 * Hanya dirender setelah jawaban dinilai.
 */
export function ExplanationCard({
  isCorrect,
  selectedAnswer,
  correctAnswer,
  explanation,
  quickTip,
}: {
  isCorrect: boolean;
  selectedAnswer: AnswerLetter | null;
  correctAnswer: AnswerLetter;
  explanation?: string | null;
  quickTip?: string | null;
}) {
  return (
    <div className="pal-card mt-4 pal-animate-in" style={{ background: "var(--pal-bg-soft)" }}>
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <span
          className={`pal-badge ${isCorrect ? "pal-badge--free" : ""}`}
          style={isCorrect ? undefined : { background: "#fff0f2", color: "#d33b57", borderColor: "#ffd6dd" }}
        >
          {isCorrect ? "✓ Jawaban Benar" : "✕ Jawaban Kurang Tepat"}
        </span>
        <span className="small text-muted-pal">
          Jawaban kamu: <strong className="text-body-pal">{selectedAnswer ?? "Tidak dijawab"}</strong>
          {" · "}
          Jawaban benar: <strong className="text-body-pal">{correctAnswer}</strong>
        </span>
      </div>

      {explanation ? (
        <div className="mb-3">
          <h3 className="h6 fw-bold mb-2">Pembahasan</h3>
          <p className="small mb-0" style={{ lineHeight: 1.8, whiteSpace: "pre-line" }}>
            {explanation}
          </p>
        </div>
      ) : null}

      {quickTip ? (
        <div className="pal-tip-card pal-tip-card--quick">
          <h3 className="h6 fw-bold mb-2 d-flex align-items-center gap-2">
            <Lightbulb size={16} aria-hidden="true" />
            Cara Cepat
          </h3>
          <p className="small mb-0" style={{ lineHeight: 1.8 }}>
            {quickTip}
          </p>
        </div>
      ) : null}
    </div>
  );
}
