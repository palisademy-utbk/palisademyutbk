import { EmptyState } from "@/components/ui/empty-state";
import { CalendarDays } from "lucide-react";

import type { WeeklyActivityPoint } from "@/services/stats-service";

/** Grafik batang aktivitas harian (jumlah soal dijawab) — SVG custom. */
export function ActivityBarChart({ data }: { data: WeeklyActivityPoint[] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Belum ada aktivitas"
        description="Jawab beberapa soal hari ini untuk mulai membangun streak belajarmu."
      />
    );
  }

  const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const max = Math.max(1, ...data.map((d) => d.questionsAnswered));

  return (
    <div>
      <div className="d-flex align-items-end gap-2" style={{ height: 132 }}>
        {data.slice(-14).map((point) => {
          const date = new Date(point.date);
          const label = Number.isNaN(date.getTime())
            ? point.date.slice(8, 10)
            : dayNames[date.getDay()];
          const heightPercent = Math.round((point.questionsAnswered / max) * 100);

          return (
            <div
              key={point.date}
              className="flex-grow-1 d-flex flex-column align-items-center justify-content-end gap-2"
              title={`${point.date}: ${point.questionsAnswered} soal dijawab`}
            >
              <span className="small fw-bold pal-tabular" style={{ fontSize: "0.6875rem" }}>
                {point.questionsAnswered > 0 ? point.questionsAnswered : ""}
              </span>
              <div
                className={point.questionsAnswered > 0 ? "pal-bar w-100" : "pal-bar pal-bar--muted w-100"}
                style={{ height: `${Math.max(4, heightPercent)}%` }}
                aria-hidden="true"
              />
              <span className="small text-muted-pal" style={{ fontSize: "0.6875rem" }}>
                {label}
              </span>
            </div>
          );
        })}
      </div>
      <p className="small text-muted-pal text-center mt-3 mb-0">Jumlah soal dijawab per hari</p>
    </div>
  );
}
