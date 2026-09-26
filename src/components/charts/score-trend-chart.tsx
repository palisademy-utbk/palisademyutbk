/**
 * Grafik perkembangan skor (Bagian 10.2 & 10.11).
 * SVG custom: ringan, tajam di semua layar, tanpa library tambahan.
 */

import type { ScoreTrendPoint } from "@/services/stats-service";
import { EmptyState } from "@/components/ui/empty-state";
import { TrendingUp } from "lucide-react";

interface ScoreTrendChartProps {
  data: ScoreTrendPoint[];
  /** Skor maksimum sumbu Y (default mengikuti max_score data). */
  maxScore?: number;
  height?: number;
}

export function ScoreTrendChart({ data, maxScore, height = 200 }: ScoreTrendChartProps) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="Belum ada data skor"
        description="Selesaikan latihan atau simulasi pertamamu untuk melihat grafik perkembangan skor di sini."
      />
    );
  }

  const width = 640;
  const paddingX = 36;
  const paddingY = 24;
  const top = maxScore ?? Math.max(1000, ...data.map((d) => d.maxScore || 1000));

  const innerWidth = width - paddingX * 2;
  const innerHeight = height - paddingY * 2;

  const points = data.map((item, index) => {
    const x =
      data.length === 1
        ? paddingX + innerWidth / 2
        : paddingX + (innerWidth * index) / (data.length - 1);
    const ratio = Math.max(0, Math.min(1, item.score / top));
    const y = paddingY + innerHeight - ratio * innerHeight;
    return { x, y, ...item };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)} ${paddingY + innerHeight} L${points[0].x.toFixed(1)} ${paddingY + innerHeight} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="w-100">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="pal-chart"
        role="img"
        aria-label={`Grafik perkembangan skor dari ${data.length} tes terakhir`}
        style={{ height }}
      >
        <defs>
          <linearGradient id="palChartGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6C4BF4" />
            <stop offset="100%" stopColor="#4F8CFF" />
          </linearGradient>
          <linearGradient id="palChartAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6C4BF4" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#6C4BF4" stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridLines.map((ratio) => {
          const y = paddingY + innerHeight - ratio * innerHeight;
          return (
            <g key={ratio}>
              <line x1={paddingX} x2={width - paddingX} y1={y} y2={y} className="pal-chart-grid-line" />
              <text x={4} y={y + 4} className="pal-chart-label">
                {Math.round(top * ratio)}
              </text>
            </g>
          );
        })}

        <path d={areaPath} className="pal-chart-area" />
        <path d={linePath} className="pal-chart-line" />

        {points.map((point) => (
          <g key={point.attemptId}>
            <circle cx={point.x} cy={point.y} r={5} className="pal-chart-dot" />
            <title>{`${point.label}: skor ${point.score}`}</title>
          </g>
        ))}

        {points.map((point, index) =>
          index % Math.ceil(points.length / 6) === 0 || index === points.length - 1 ? (
            <text
              key={`label-${point.attemptId}`}
              x={point.x}
              y={height - 4}
              textAnchor="middle"
              className="pal-chart-label"
            >
              {point.label.length > 14 ? `${point.label.slice(0, 13)}…` : point.label}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}
