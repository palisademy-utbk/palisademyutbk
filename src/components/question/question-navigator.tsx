import { cx } from "@/lib/utils";

/**
 * QuestionNavigator (Bagian 10.9 & 10.18): grid nomor soal dengan status
 * belum dijawab / sudah dijawab / soal aktif.
 */
export function QuestionNavigator({
  total,
  currentIndex,
  answered,
  onSelect,
  compact = false,
}: {
  total: number;
  currentIndex: number;
  /** Set berisi nomor soal (0-based) yang sudah dijawab. */
  answered: Set<number>;
  onSelect: (index: number) => void;
  compact?: boolean;
}) {
  return (
    <div>
      <div className="d-flex flex-wrap align-items-center gap-3 mb-3 small text-muted-pal">
        <span className="d-inline-flex align-items-center gap-2">
          <span
            aria-hidden="true"
            style={{ width: 12, height: 12, borderRadius: 4, background: "#fff", border: "1px solid var(--pal-border)" }}
          />
          Belum dijawab
        </span>
        <span className="d-inline-flex align-items-center gap-2">
          <span
            aria-hidden="true"
            style={{ width: 12, height: 12, borderRadius: 4, background: "var(--pal-primary-soft)", border: "1px solid #d6cbfb" }}
          />
          Sudah dijawab
        </span>
        <span className="d-inline-flex align-items-center gap-2">
          <span
            aria-hidden="true"
            style={{ width: 12, height: 12, borderRadius: 4, background: "var(--pal-primary)" }}
          />
          Soal aktif
        </span>
      </div>

      <div className={cx("pal-question-nav-grid", compact && "gap-2")} role="group" aria-label="Navigasi nomor soal">
        {Array.from({ length: total }).map((_, index) => {
          const isActive = index === currentIndex;
          const isAnswered = answered.has(index);

          return (
            <button
              key={index}
              type="button"
              className={cx(
                "pal-question-nav-item",
                isAnswered && !isActive && "pal-question-nav-item--answered",
                isActive && "pal-question-nav-item--active",
              )}
              onClick={() => onSelect(index)}
              aria-current={isActive ? "true" : undefined}
              aria-label={`Soal ${index + 1}${isAnswered ? ", sudah dijawab" : ", belum dijawab"}`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <p className="small text-muted-pal mt-3 mb-0">
        {answered.size} dari {total} soal terjawab
      </p>
    </div>
  );
}
