import React, { useState } from 'react';

// Demographic Statistics matching Python's analytics
const genderData = [
  { label: 'Female (F)', percentage: 67.1, color: '#3b82f6', count: '24,462' },
  { label: 'Male (M)', percentage: 32.9, color: '#06b6d4', count: '11,995' }
];

const educationData = [
  { label: 'Secondary / Special', percentage: 71.5, color: '#3b82f6' },
  { label: 'Higher Education', percentage: 25.4, color: '#8b5cf6' },
  { label: 'Incomplete Higher', percentage: 2.7, color: '#a855f7' },
  { label: 'Lower Secondary', percentage: 0.3, color: '#ec4899' },
  { label: 'Academic Degree', percentage: 0.1, color: '#f97316' }
];

const occupationIncomeData = [
  { field: 'Managers & Executives', avgIncome: 310000, color: '#3b82f6' },
  { field: 'Core Staff', avgIncome: 240000, color: '#6366f1' },
  { field: 'Laborers', avgIncome: 185000, color: '#8b5cf6' },
  { field: 'Sales Staff', avgIncome: 140000, color: '#ec4899' },
  { field: 'Drivers', avgIncome: 115000, color: '#f97316' }
];

const correlationMatrix = [
  { x: 'Income', y: 'Income', val: 1.00 },
  { x: 'Income', y: 'Age', val: 0.06 },
  { x: 'Income', y: 'Tenure', val: 0.11 },
  { x: 'Income', y: 'Family', val: 0.02 },
  { x: 'Income', y: 'Approval', val: 0.08 },
  
  { x: 'Age', y: 'Income', val: 0.06 },
  { x: 'Age', y: 'Age', val: 1.00 },
  { x: 'Age', y: 'Tenure', val: 0.42 },
  { x: 'Age', y: 'Family', val: -0.31 },
  { x: 'Age', y: 'Approval', val: 0.15 },
  
  { x: 'Tenure', y: 'Income', val: 0.11 },
  { x: 'Tenure', y: 'Age', val: 0.42 },
  { x: 'Tenure', y: 'Tenure', val: 1.00 },
  { x: 'Tenure', y: 'Family', val: -0.22 },
  { x: 'Tenure', y: 'Approval', val: 0.23 },
  
  { x: 'Family', y: 'Income', val: 0.02 },
  { x: 'Family', y: 'Age', val: -0.31 },
  { x: 'Family', y: 'Tenure', val: -0.22 },
  { x: 'Family', y: 'Family', val: 1.00 },
  { x: 'Family', y: 'Approval', val: -0.04 },
  
  { x: 'Approval', y: 'Income', val: 0.08 },
  { x: 'Approval', y: 'Age', val: 0.15 },
  { x: 'Approval', y: 'Tenure', val: 0.23 },
  { x: 'Approval', y: 'Family', val: -0.04 },
  { x: 'Approval', y: 'Approval', val: 1.00 }
];

export const GenderChart: React.FC = () => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div className="flex flex-col md:flex-row items-center justify-around h-64">
      {/* Visual Donut Chart SVG */}
      <div className="relative w-40 h-40">
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          {/* Female segment: 67.1% */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="transparent"
            stroke="#3b82f6"
            strokeWidth={hoveredIdx === 0 ? '14' : '10'}
            strokeDasharray={`${67.1 * 2.512} ${100 * 2.512}`}
            strokeDashoffset="0"
            className="transition-all duration-200 cursor-pointer"
            onMouseEnter={() => setHoveredIdx(0)}
            onMouseLeave={() => setHoveredIdx(null)}
          />
          {/* Male segment: 32.9% */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="transparent"
            stroke="#06b6d4"
            strokeWidth={hoveredIdx === 1 ? '14' : '10'}
            strokeDasharray={`${32.9 * 2.512} ${100 * 2.512}`}
            strokeDashoffset={`-${67.1 * 2.512}`}
            className="transition-all duration-200 cursor-pointer"
            onMouseEnter={() => setHoveredIdx(1)}
            onMouseLeave={() => setHoveredIdx(null)}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-200">36.4k</span>
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Matched</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col gap-3 mt-4 md:mt-0">
        {genderData.map((item, idx) => (
          <div 
            key={item.label}
            className={`flex items-center gap-3 p-2 rounded-lg transition-all ${
              hoveredIdx === idx ? 'bg-slate-50 dark:bg-slate-800 scale-105' : ''
            }`}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: item.color }} />
            <div>
              <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">{item.label}</span>
              <span className="block text-xs text-slate-400 font-mono">{item.percentage}% ({item.count} rows)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const EducationChart: React.FC = () => {
  return (
    <div className="flex flex-col gap-3.5 justify-center h-64">
      {educationData.map((item) => (
        <div key={item.label} className="w-full">
          <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
            <span>{item.label}</span>
            <span className="font-mono">{item.percentage}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{ 
                backgroundColor: item.color,
                width: `${item.percentage}%` 
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export const IncomeOccupationChart: React.FC = () => {
  return (
    <div className="flex flex-col justify-between h-80 py-4">
      <div className="flex-1 flex flex-col gap-4">
        {occupationIncomeData.map((item) => (
          <div key={item.field} className="flex items-center">
            <div className="w-44 text-right pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
              {item.field}
            </div>
            <div className="flex-1">
              <div className="relative flex items-center h-8 bg-slate-50 dark:bg-slate-900/40 rounded-md overflow-hidden">
                <div
                  className="h-full transition-all duration-1000 ease-out flex items-center justify-end pr-3"
                  style={{
                    backgroundColor: `${item.color}20`,
                    borderLeft: `4px solid ${item.color}`,
                    width: `${(item.avgIncome / 350000) * 100}%`
                  }}
                >
                  <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                    ${item.avgIncome.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* X Axis grid markers */}
      <div className="flex justify-between pl-44 border-t border-slate-100 dark:border-slate-800/60 pt-2 text-[10px] font-mono text-slate-400">
        <span>$0</span>
        <span>$100k</span>
        <span>$200k</span>
        <span>$300k</span>
        <span>$400k max</span>
      </div>
    </div>
  );
};

export const CorrelationHeatmap: React.FC = () => {
  const variables = ['Income', 'Age', 'Tenure', 'Family', 'Approval'];

  const getHeatmapBg = (val: number) => {
    if (val === 1) return 'bg-blue-600 dark:bg-blue-700 text-white';
    if (val > 0.3) return 'bg-blue-400 dark:bg-blue-500 text-white';
    if (val > 0.1) return 'bg-blue-200 dark:bg-blue-300 text-blue-900';
    if (val > 0) return 'bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300';
    if (val < -0.2) return 'bg-orange-200 dark:bg-orange-900/30 text-orange-900 dark:text-orange-300';
    return 'bg-orange-100 dark:bg-orange-900/10 text-orange-800 dark:text-orange-400';
  };

  return (
    <div className="flex flex-col items-center justify-center h-80 py-2">
      <div className="grid grid-cols-6 gap-1 w-full max-w-md">
        {/* Y Axis Label Headers */}
        <div className="col-span-1" />
        {variables.map((v) => (
          <div key={`header-x-${v}`} className="col-span-1 text-center text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            {v}
          </div>
        ))}

        {variables.map((y) => (
          <React.Fragment key={`row-${y}`}>
            {/* Row header label */}
            <div className="col-span-1 flex items-center justify-end pr-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">
              {y}
            </div>
            {/* Heatmap cells */}
            {variables.map((x) => {
              const cell = correlationMatrix.find((c) => c.x === x && c.y === y);
              const val = cell ? cell.val : 0;
              return (
                <div
                  key={`cell-${x}-${y}`}
                  className={`col-span-1 aspect-square rounded flex flex-col items-center justify-center text-xs font-mono font-bold shadow-sm transition-all duration-200 hover:scale-115 hover:z-10 ${getHeatmapBg(val)}`}
                  title={`Correlation (${x} vs ${y}): ${val}`}
                >
                  {val.toFixed(2)}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-4 text-[10px] font-semibold text-slate-400 uppercase">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-blue-600 rounded" />
          <span>Positive (+1.0)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-blue-100 dark:bg-blue-900/20 rounded" />
          <span>Neutral (0.0)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-orange-200 rounded" />
          <span>Negative (-0.3)</span>
        </div>
      </div>
    </div>
  );
};
