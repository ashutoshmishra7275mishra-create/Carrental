

// 1. Line/Area Chart for Revenue Trends
export function RevenueChart({ data }) {
  // Mock daily revenue points (data passed from dashboard)
  const points = data && data.length > 0 ? data : [1200, 1850, 1400, 2800, 2200, 3400, 2900];
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const width = 500;
  const height = 200;
  const padding = 30;

  const maxVal = Math.max(...points) > 0 ? Math.max(...points) * 1.1 : 100;
  const minVal = 0;

  // Calculate coordinates
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const divisor = (maxVal - minVal) === 0 ? 1 : (maxVal - minVal);
  const coords = points.map((val, index) => {
    const x = padding + (points.length > 1 ? (index / (points.length - 1)) * chartWidth : 0);
    const y = padding + chartHeight - ((val - minVal) / divisor) * chartHeight;
    return { x, y, val };
  });

  // Generate SVG path strings
  let linePath = '';
  let areaPath = '';

  if (coords.length > 0) {
    linePath = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      linePath += ` L ${coords[i].x} ${coords[i].y}`;
    }

    areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padding} L ${coords[0].x} ${height - padding} Z`;
  }

  return (
    <div className="custom-chart-wrapper">
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" className="svg-chart">
        <defs>
          {/* Glowing Area Gradient */}
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
          </linearGradient>
          {/* Glowing Line Gradient */}
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = padding + chartHeight * ratio;
          const gridVal = Math.round(maxVal - (maxVal * ratio));
          return (
            <g key={idx}>
              <line 
                x1={padding} 
                y1={y} 
                x2={width - padding} 
                y2={y} 
                className="chart-gridline" 
              />
              <text 
                x={padding - 5} 
                y={y + 4} 
                className="chart-axis-label text-right"
              >
                ${gridVal}
              </text>
            </g>
          );
        })}

        {/* Areas & Lines */}
        {areaPath && <path d={areaPath} fill="url(#areaGrad)" />}
        {linePath && (
          <path 
            d={linePath} 
            fill="none" 
            stroke="url(#lineGrad)" 
            strokeWidth="3" 
            strokeLinecap="round" 
            className="chart-line-animate"
          />
        )}

        {/* Data Interactive Nodes */}
        {coords.map((coord, idx) => (
          <g key={idx} className="chart-node-group">
            <circle 
              cx={coord.x} 
              cy={coord.y} 
              r="5" 
              className="chart-node-core" 
            />
            <circle 
              cx={coord.x} 
              cy={coord.y} 
              r="10" 
              className="chart-node-glow" 
            />
            {/* Pop-up tooltip indicator */}
            <text 
              x={coord.x} 
              y={coord.y - 12} 
              className="chart-node-tooltip"
            >
              ${coord.val}
            </text>
            {/* X-axis labels */}
            <text 
              x={coord.x} 
              y={height - padding + 18} 
              className="chart-axis-label text-center"
            >
              {labels[idx]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// 2. Bar Chart for Category Shares
export function CategoryBarChart({ data }) {
  // Data: array of object { category: 'sports', bookings: 12 }
  const categories = data || [
    { name: 'Sports', count: 18, color: '#f59e0b' },
    { name: 'Electric', count: 14, color: '#10b981' },
    { name: 'Luxury', count: 10, color: '#3b82f6' },
    { name: 'SUV', count: 12, color: '#ec4899' },
    { name: 'Economy', count: 8, color: '#8b5cf6' }
  ];

  const width = 500;
  const height = 200;
  const padding = 30;

  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const maxCount = Math.max(...categories.map(c => c.count)) > 0 
    ? Math.max(...categories.map(c => c.count)) * 1.15 
    : 10;
  const barWidth = (chartWidth / categories.length) * 0.6;
  const barSpacing = (chartWidth / categories.length) * 0.4;

  return (
    <div className="custom-chart-wrapper">
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" className="svg-chart">
        {/* Horizontal gridlines */}
        {[0, 0.5, 1].map((ratio, idx) => {
          const y = padding + chartHeight * ratio;
          const gridVal = Math.round(maxCount - (maxCount * ratio));
          return (
            <g key={idx}>
              <line 
                x1={padding} 
                y1={y} 
                x2={width - padding} 
                y2={y} 
                className="chart-gridline" 
              />
              <text 
                x={padding - 8} 
                y={y + 4} 
                className="chart-axis-label text-right"
              >
                {gridVal}
              </text>
            </g>
          );
        })}

        {/* Vertical Bars */}
        {categories.map((cat, index) => {
          const barHeight = (cat.count / maxCount) * chartHeight;
          const x = padding + (index * (barWidth + barSpacing)) + barSpacing / 2;
          const y = height - padding - barHeight;

          return (
            <g key={cat.name} className="chart-bar-group">
              {/* Bar Rect */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="4"
                fill={cat.color}
                opacity="0.85"
                className="chart-bar-rect"
              />
              {/* Count Value text */}
              <text
                x={x + barWidth / 2}
                y={y - 8}
                className="chart-bar-val"
              >
                {cat.count}
              </text>
              {/* Category Label */}
              <text
                x={x + barWidth / 2}
                y={height - padding + 18}
                className="chart-axis-label text-center"
              >
                {cat.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
