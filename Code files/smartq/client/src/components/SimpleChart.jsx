import React from 'react';

// Clean SaaS grouped bar chart in Navy & Teal
export const BarTrendChart = ({
  data = [],
  primaryKey = 'appointments',
  secondaryKey = 'served',
  primaryLabel = 'Appointments',
  secondaryLabel = 'Served',
  labelKey = 'label',
  height = 190
}) => {
  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(Number(d[primaryKey] || 0), Number(d[secondaryKey] || 0)))
  );

  return (
    <div className="w-full">
      <div className="flex items-center justify-end gap-4 mb-3 text-xs font-medium text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-navy-800 inline-block" />
          {primaryLabel}
        </span>
        {secondaryKey && (
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-teal-500 inline-block" />
            {secondaryLabel}
          </span>
        )}
      </div>

      <div
        className="flex items-end justify-between gap-2 border-b border-slate-200 pb-2 px-1"
        style={{ height }}
      >
        {data.map((item, idx) => {
          const val1 = Number(item[primaryKey] || 0);
          const val2 = secondaryKey ? Number(item[secondaryKey] || 0) : 0;
          const h1 = Math.max(val1 > 0 ? 8 : 3, Math.round((val1 / maxVal) * (height - 32)));
          const h2 = Math.max(val2 > 0 ? 8 : 3, Math.round((val2 / maxVal) * (height - 32)));

          return (
            <div key={idx} className="flex-1 flex flex-col items-center justify-end group h-full">
              <div className="flex items-end gap-1 h-full pb-1">
                <div className="relative flex flex-col items-center justify-end h-full">
                  <span className="text-[10px] font-semibold text-navy-800 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {val1}
                  </span>
                  <div
                    style={{ height: `${h1}px` }}
                    className="w-3 sm:w-4 bg-navy-800 rounded-t transition-all duration-300 group-hover:bg-navy-700"
                    title={`${primaryLabel}: ${val1}`}
                  />
                </div>
                {secondaryKey && (
                  <div className="relative flex flex-col items-center justify-end h-full">
                    <span className="text-[10px] font-semibold text-teal-600 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {val2}
                    </span>
                    <div
                      style={{ height: `${h2}px` }}
                      className="w-3 sm:w-4 bg-teal-500 rounded-t transition-all duration-300 group-hover:bg-teal-600"
                      title={`${secondaryLabel}: ${val2}`}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between gap-2 pt-2 px-1">
        {data.map((item, idx) => (
          <div key={idx} className="flex-1 text-center text-[11px] font-medium text-slate-500 truncate">
            {item[labelKey]}
          </div>
        ))}
      </div>
    </div>
  );
};

// Horizontal breakdown bars for department load or status distribution
export const HorizontalMetricList = ({ items = [] }) => {
  const maxVal = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="space-y-3.5">
      {items.map((item, idx) => {
        const pct = Math.round((item.value / maxVal) * 100);
        return (
          <div key={idx}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-navy-900">{item.label}</span>
              <span className="text-slate-500 font-medium">{item.meta || item.value}</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                style={{ width: `${pct}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  item.color || 'bg-teal-600'
                }`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
