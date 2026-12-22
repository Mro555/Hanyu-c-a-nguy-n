import React, { useState } from 'react';
import {
  ScoreTrendPoint,
  SkillRadarAxisData,
} from '../../utils/mockTestGenerator';

interface SkillRadarChartProps {
  axes: SkillRadarAxisData[];
  isDark: boolean;
}

/**
 * Pure-SVG 4-Axis Skill Radar Chart (Nghe hiểu – Từ vựng – Ngữ pháp – Sắp xếp/Đọc).
 * Zero external chart dependencies; crisp in both Light & Dark themes.
 */
export function SkillRadarChart({ axes, isDark }: SkillRadarChartProps) {
  // Expected order: 0 = Top (Listening), 1 = Right (Vocab), 2 = Bottom (Grammar), 3 = Left (Reorder)
  const cx = 210;
  const cy = 148;
  const maxR = 92;
  const levels = [25, 50, 75, 100];

  const angles = [
    -Math.PI / 2, // Top: Nghe hiểu
    0,            // Right: Từ vựng
    Math.PI / 2,  // Bottom: Ngữ pháp
    Math.PI,      // Left: Sắp xếp / Đọc
  ];

  const getPoint = (axisIdx: number, valuePct: number) => {
    const r = (Math.max(0, Math.min(100, valuePct)) / 100) * maxR;
    const angle = angles[axisIdx] ?? 0;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const polygonPoints = (pct: number) =>
    angles
      .map((_, i) => {
        const p = getPoint(i, pct);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

  const dataPoints = axes.slice(0, 4).map((axis, idx) => ({
    axis,
    point: getPoint(idx, axis.hasData ? Math.max(axis.score, 4) : 0),
  }));

  const hasAnyData = axes.some((a) => a.hasData);
  const dataPolygon = dataPoints
    .map((d) => `${d.point.x.toFixed(1)},${d.point.y.toFixed(1)}`)
    .join(' ');

  const gridStroke = isDark ? '#334155' : '#CBD5E1';
  const axisStroke = isDark ? '#475569' : '#94A3B8';
  const fillArea = isDark ? 'rgba(99, 102, 241, 0.30)' : 'rgba(79, 70, 229, 0.20)';
  const strokeArea = isDark ? '#818CF8' : '#4F46E5';
  const ringLabelColor = isDark ? '#64748B' : '#94A3B8';

  const labelAnchors: {
    x: number;
    y: number;
    anchor: 'middle' | 'start' | 'end';
  }[] = [
    { x: cx, y: cy - maxR - 20, anchor: 'middle' }, // Top
    { x: cx + maxR + 14, y: cy - 4, anchor: 'start' }, // Right
    { x: cx, y: cy + maxR + 22, anchor: 'middle' }, // Bottom
    { x: cx - maxR - 14, y: cy - 4, anchor: 'end' }, // Left
  ];

  return (
    <div
      data-testid="mock-radar-chart"
      className="w-full flex flex-col items-center"
    >
      <svg
        viewBox="0 0 420 302"
        className="w-full max-w-[420px] h-auto select-none"
        role="img"
        aria-label="Biểu đồ Radar 4 kỹ năng HSK: Nghe hiểu, Từ vựng, Ngữ pháp, Sắp xếp câu"
      >
        {/* Concentric diamond grid rings */}
        {levels.map((lvl) => (
          <polygon
            key={lvl}
            points={polygonPoints(lvl)}
            fill={lvl === 100 ? (isDark ? 'rgba(30,41,59,0.45)' : 'rgba(248,250,252,0.85)') : 'none'}
            stroke={gridStroke}
            strokeWidth={lvl === 100 ? 1.25 : 0.9}
            strokeDasharray={lvl === 100 ? undefined : '3 3'}
          />
        ))}

        {/* 4 Axis lines */}
        {angles.map((_, idx) => {
          const end = getPoint(idx, 100);
          return (
            <line
              key={idx}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke={axisStroke}
              strokeWidth={1}
              opacity={0.7}
            />
          );
        })}

        {/* Percentage tick markers along top-right diagonal */}
        {[50, 100].map((lvl) => (
          <text
            key={lvl}
            x={cx + 5}
            y={cy - (lvl / 100) * maxR + 10}
            fontSize="9.5"
            fontWeight="700"
            fill={ringLabelColor}
            className="tabular-nums"
          >
            {lvl}%
          </text>
        ))}

        {/* Data polygon */}
        {hasAnyData && (
          <>
            <polygon
              points={dataPolygon}
              fill={fillArea}
              stroke={strokeArea}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            {dataPoints.map(({ axis, point }) => (
              <g key={axis.skill}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={5}
                  fill={isDark ? '#0F172A' : '#FFFFFF'}
                  stroke={strokeArea}
                  strokeWidth={2.5}
                />
              </g>
            ))}
          </>
        )}

        {/* Axis labels + live percentages */}
        {axes.slice(0, 4).map((axis, idx) => {
          const pos = labelAnchors[idx];
          const scoreColor = !axis.hasData
            ? isDark
              ? '#64748B'
              : '#94A3B8'
            : axis.score >= 80
              ? isDark
                ? '#34D399'
                : '#15803D'
              : axis.score >= 60
                ? isDark
                  ? '#FBBF24'
                  : '#B45309'
                : isDark
                  ? '#FB7185'
                  : '#BE123C';

          return (
            <g key={axis.skill}>
              <text
                x={pos.x}
                y={pos.y}
                textAnchor={pos.anchor}
                fontSize="11.5"
                fontWeight="800"
                fill={isDark ? '#E2E8F0' : '#1E293B'}
              >
                {axis.shortLabelVn}
              </text>
              <text
                x={pos.x}
                y={pos.y + 15}
                textAnchor={pos.anchor}
                fontSize="11"
                fontWeight="800"
                fill={scoreColor}
                className="tabular-nums"
              >
                {axis.hasData ? `${axis.score}%` : '--'}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Clean source metadata breakdown under radar */}
      <div className="w-full grid grid-cols-2 gap-2 mt-1">
        {axes.map((axis) => (
          <div
            key={axis.skill}
            className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                {axis.labelVn}{' '}
                <span className="font-cn font-normal text-slate-400 dark:text-slate-500">
                  {axis.labelCn}
                </span>
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {axis.sourceDetail}
              </p>
            </div>
            <span className="text-xs font-black tabular-nums text-indigo-700 dark:text-indigo-300 shrink-0">
              {axis.hasData ? `${axis.score}%` : '--'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ScoreTrendLineChartProps {
  points: ScoreTrendPoint[];
  isDark: boolean;
  onSelectExam?: (examId: string) => void;
}

/**
 * Pure-SVG Line Chart plotting the Admin's last up to 10 Mock Exam scores (0–100).
 */
export function ScoreTrendLineChart({
  points,
  isDark,
  onSelectExam,
}: ScoreTrendLineChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 440;
  const height = 240;
  const padLeft = 38;
  const padRight = 20;
  const padTop = 22;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yForScore = (score: number) =>
    padTop + plotH - (Math.max(0, Math.min(100, score)) / 100) * plotH;

  const xForIndex = (idx: number, total: number) => {
    if (total <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (total - 1)) * plotW;
  };

  if (points.length === 0) {
    return (
      <div
        data-testid="mock-trend-chart-empty"
        className="w-full h-[240px] rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-center px-6"
      >
        <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
          Chưa có lịch sử điểm thi thử
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
          Hoàn thành đề thi thử đầu tiên để hệ thống vẽ biểu đồ tiến bộ qua 10 lần thi gần nhất.
        </p>
      </div>
    );
  }

  const coords = points.map((pt, idx) => ({
    pt,
    x: xForIndex(idx, points.length),
    y: yForScore(pt.score100),
  }));

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(
          1
        )} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const strokeColor = isDark ? '#34D399' : '#15803D';
  const gridColor = isDark ? '#334155' : '#E2E8F0';
  const passLineColor = isDark ? '#F59E0B' : '#D97706';
  const labelColor = isDark ? '#94A3B8' : '#64748B';

  const activeHover =
    hoveredIdx !== null && coords[hoveredIdx] ? coords[hoveredIdx] : null;

  return (
    <div data-testid="mock-trend-chart" className="w-full">
      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
        <span>Thang điểm 0 – 100 ({points.length} lần thi gần nhất)</span>
        <span className="tabular-nums">
          {activeHover
            ? `${activeHover.pt.dateLabel} · ${activeHover.pt.courseScopeLabel}: ${activeHover.pt.score100}/100`
            : 'Mốc đạt chuẩn: 60 điểm'}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto select-none"
        role="img"
        aria-label="Biểu đồ đường xu hướng điểm số 10 lần thi thử gần nhất"
      >
        <defs>
          <linearGradient id="mockScoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity={isDark ? 0.34 : 0.22} />
            <stop offset="100%" stopColor={strokeColor} stopOpacity={0.02} />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines at 0, 60 (Pass), 90 (Excellent), 100 */}
        {[0, 60, 90, 100].map((val) => {
          const y = yForScore(val);
          const isPass = val === 60;
          return (
            <g key={val}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={isPass ? passLineColor : gridColor}
                strokeWidth={isPass ? 1.25 : 1}
                strokeDasharray={isPass ? '4 4' : val === 0 ? undefined : '2 3'}
                opacity={isPass ? 0.75 : 0.9}
              />
              <text
                x={padLeft - 7}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10"
                fontWeight={isPass ? '800' : '600'}
                fill={isPass ? passLineColor : labelColor}
                className="tabular-nums"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Area fill under curve */}
        {areaPath && <path d={areaPath} fill="url(#mockScoreAreaGrad)" />}

        {/* Main score trend line */}
        {coords.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points + score labels + date labels */}
        {coords.map((c, idx) => {
          const isHovered = hoveredIdx === idx;
          const dotColor =
            c.pt.score100 >= 90
              ? isDark
                ? '#34D399'
                : '#15803D'
              : c.pt.score100 >= 60
                ? isDark
                  ? '#60A5FA'
                  : '#2563EB'
                : isDark
                  ? '#FB7185'
                  : '#DC2626';

          return (
            <g
              key={c.pt.examId}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => onSelectExam?.(c.pt.examId)}
            >
              <circle
                cx={c.x}
                cy={c.y}
                r={isHovered ? 7 : 5}
                fill={isDark ? '#0F172A' : '#FFFFFF'}
                stroke={dotColor}
                strokeWidth={2.75}
              />
              <text
                x={c.x}
                y={Math.max(13, c.y - 10)}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="800"
                fill={isDark ? '#F1F5F9' : '#0F172A'}
                className="tabular-nums"
              >
                {c.pt.score100}
              </text>
              <text
                x={c.x}
                y={height - 14}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill={labelColor}
                className="tabular-nums"
              >
                {c.pt.dateLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
