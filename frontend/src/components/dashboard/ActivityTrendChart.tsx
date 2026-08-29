import { useId, useState } from 'react';
import type { DayActivity } from '../../types/dashboard';

type ActivityTrendChartProps = {
  data: DayActivity[];
};

export function ActivityTrendChart({ data }: ActivityTrendChartProps) {
  const gradientId = useId();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return <div className="empty-chart-message">No activity data recorded in the last 7 days.</div>;
  }

  const width = 500;
  const height = 180;
  const padding = { top: 20, right: 25, bottom: 35, left: 35 };

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxDuration = Math.max(...data.map((d) => d.duration), 30);
  // Round up max to nearest nice number
  const yMax = Math.ceil(maxDuration / 10) * 10;

  const points = data.map((d, index) => {
    const x = padding.left + (index / (data.length - 1 || 1)) * chartWidth;
    const y = padding.top + chartHeight - (d.duration / yMax) * chartHeight;
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, point, i) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    // Catmull-Rom or cubic bezier smoothing
    const prev = points[i - 1];
    const cpX1 = prev.x + (point.x - prev.x) / 2;
    const cpX2 = cpX1;
    return `${acc} C ${cpX1} ${prev.y}, ${cpX2} ${point.y}, ${point.x} ${point.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding.bottom} L ${points[0].x} ${height - padding.bottom} Z`;

  function formatDateLabel(dateStr: string) {
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return d.toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'numeric',
          day: 'numeric',
        });
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  }

  return (
    <div className="chart-container">
      <div className="chart-header">
        <div>
          <h4>Study Time Trend</h4>
          <p className="chart-subtitle">Last 7 days (minutes per day)</p>
        </div>
        {hoveredIndex !== null && points[hoveredIndex] ? (
          <div className="chart-tooltip-badge">
            <strong>{points[hoveredIndex].duration} mins</strong> (
            {points[hoveredIndex].eventsCount} events)
          </div>
        ) : null}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="trend-svg"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="7-day activity line chart"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = padding.top + chartHeight * (1 - ratio);
          const value = Math.round(yMax * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
              />
              <text x={padding.left - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
                {value}m
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={areaD} fill={`url(#${gradientId})`} />

        {/* Line */}
        <path d={pathD} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" />

        {/* Data points and X-axis labels */}
        {points.map((point, index) => {
          const isHovered = hoveredIndex === index;
          return (
            <g
              key={point.date}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="chart-point-group"
            >
              {/* Invisible touch area */}
              <circle cx={point.x} cy={point.y} r={16} fill="transparent" />

              {/* Outer halo on hover */}
              {isHovered ? (
                <circle cx={point.x} cy={point.y} r={8} fill="#93c5fd" opacity={0.6} />
              ) : null}

              {/* Point */}
              <circle
                cx={point.x}
                cy={point.y}
                r={isHovered ? 5 : 3.5}
                fill={isHovered ? '#1d4ed8' : '#3b82f6'}
                stroke="#ffffff"
                strokeWidth={2}
              />

              {/* Date label */}
              <text
                x={point.x}
                y={height - padding.bottom + 18}
                textAnchor="middle"
                className={`chart-axis-text ${isHovered ? 'axis-active' : ''}`}
              >
                {formatDateLabel(point.date)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
