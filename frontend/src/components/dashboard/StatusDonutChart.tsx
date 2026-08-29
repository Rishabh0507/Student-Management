import { useState } from 'react';
import type { StatusDistribution } from '../../types/dashboard';

type StatusDonutChartProps = {
  distribution: StatusDistribution;
  totalLessons: number;
};

export function StatusDonutChart({ distribution, totalLessons }: StatusDonutChartProps) {
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);

  const completed = distribution?.completed ?? 0;
  const inProgress = distribution?.inProgress ?? 0;
  const notStarted = distribution?.notStarted ?? Math.max(0, totalLessons - completed - inProgress);
  const total = totalLessons || completed + inProgress + notStarted || 1;

  const slices = [
    { key: 'completed', label: 'Completed', value: completed, color: '#10b981' },
    { key: 'inProgress', label: 'In Progress', value: inProgress, color: '#3b82f6' },
    { key: 'notStarted', label: 'Not Started', value: notStarted, color: '#cbd5e1' },
  ];

  const size = 180;
  const center = size / 2;
  const radius = 68;
  const innerRadius = 46;

  let cumulativeAngle = -Math.PI / 2; // start at top 12 o'clock

  const slicePaths = slices.map((slice) => {
    const angle = (slice.value / total) * 2 * Math.PI;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + angle;
    cumulativeAngle = endAngle;

    if (slice.value === 0) return null;

    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);

    const ix1 = center + innerRadius * Math.cos(startAngle);
    const iy1 = center + innerRadius * Math.sin(startAngle);
    const ix2 = center + innerRadius * Math.cos(endAngle);
    const iy2 = center + innerRadius * Math.sin(endAngle);

    const largeArcFlag = angle > Math.PI ? 1 : 0;

    // Full circle special case
    if (slice.value === total) {
      return {
        ...slice,
        isFull: true,
        path: `M ${center} ${center - radius} A ${radius} ${radius} 0 1 1 ${center} ${center + radius} A ${radius} ${radius} 0 1 1 ${center} ${center - radius} M ${center} ${center - innerRadius} A ${innerRadius} ${innerRadius} 0 1 0 ${center} ${center + innerRadius} A ${innerRadius} ${innerRadius} 0 1 0 ${center} ${center - innerRadius} Z`,
      };
    }

    const path = `M ${ix1} ${iy1} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${ix2} ${iy2} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${ix1} ${iy1} Z`;

    return {
      ...slice,
      path,
    };
  });

  const completionRate = totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0;

  return (
    <div className="donut-container">
      <div className="chart-header">
        <h4>Status Distribution</h4>
        <p className="chart-subtitle">{totalLessons} total lessons</p>
      </div>

      <div className="donut-content">
        <div className="donut-svg-wrapper">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="donut-svg"
            role="img"
            aria-label="Completion status donut chart"
          >
            {slicePaths.map((slice) => {
              if (!slice) return null;
              const isHovered = hoveredSlice === slice.key;
              return (
                <path
                  key={slice.key}
                  d={slice.path}
                  fill={slice.color}
                  opacity={hoveredSlice === null || isHovered ? 1 : 0.6}
                  style={{
                    transition: 'opacity 0.2s ease, transform 0.2s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={() => setHoveredSlice(slice.key)}
                  onMouseLeave={() => setHoveredSlice(null)}
                />
              );
            })}
          </svg>
          <div className="donut-center-text">
            <span className="donut-percentage">{completionRate}%</span>
            <small>Done</small>
          </div>
        </div>

        <div className="donut-legend">
          {slices.map((slice) => {
            const percentage =
              totalLessons > 0 ? Math.round((slice.value / totalLessons) * 100) : 0;
            const isHovered = hoveredSlice === slice.key;
            return (
              <div
                key={slice.key}
                className={`legend-item ${isHovered ? 'legend-hovered' : ''}`}
                onMouseEnter={() => setHoveredSlice(slice.key)}
                onMouseLeave={() => setHoveredSlice(null)}
              >
                <div className="legend-marker" style={{ backgroundColor: slice.color }} />
                <div className="legend-info">
                  <span className="legend-label">{slice.label}</span>
                  <span className="legend-value">
                    <strong>{slice.value}</strong> ({percentage}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
