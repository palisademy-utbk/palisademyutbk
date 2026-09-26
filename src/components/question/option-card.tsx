import { Check, X } from "lucide-react";

import { cx } from "@/lib/utils";
import type { AnswerLetter } from "@/types/database";

/**
 * OptionCard (Bagian 10.18): opsi A–E sebagai radio-style card.
 * State berubah saat dipilih; setelah dinilai menampilkan benar/salah.
 */

export interface OptionItem {
  letter: AnswerLetter;
  text: string;
}

interface OptionCardProps {
  option: OptionItem;
  name: string;
  selected: boolean;
  onSelect: (letter: AnswerLetter) => void;
  /** Bila terisi, komponen menampilkan hasil penilaian. */
  revealed?: boolean;
  isCorrect?: boolean;
  isUserChoice?: boolean;
  disabled?: boolean;
}

export function OptionCard({
  option,
  name,
  selected,
  onSelect,
  revealed = false,
  isCorrect,
  isUserChoice = false,
  disabled = false,
}: OptionCardProps) {
  const id = `${name}-${option.letter}`;

  const stateClass = revealed
    ? isCorrect
      ? "pal-option--correct"
      : isUserChoice
        ? "pal-option--wrong"
        : ""
    : selected
      ? "pal-option--selected"
      : "";

  return (
    <div>
      <input
        type="radio"
        className="visually-hidden"
        id={id}
        name={name}
        value={option.letter}
        checked={selected}
        disabled={disabled}
        onChange={() => onSelect(option.letter)}
      />
      <label
        htmlFor={id}
        className={cx("pal-option", stateClass, disabled && "opacity-75")}
        aria-disabled={disabled}
      >
        <span className="pal-option-letter" aria-hidden="true">
          {revealed && isCorrect ? (
            <Check size={15} />
          ) : revealed && isUserChoice && !isCorrect ? (
            <X size={15} />
          ) : (
            option.letter
          )}
        </span>
        <span className="pal-option-text">{option.text}</span>
      </label>
    </div>
  );
}
