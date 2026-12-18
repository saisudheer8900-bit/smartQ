import React from 'react';

const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'teal', trend }) => {
  const accents = {
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    navy: 'bg-navy-50 text-navy-700 border-navy-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    sky: 'bg-sky-50 text-sky-600 border-sky-100',
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-card hover:shadow-card-hover transition-shadow duration-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="text-2xl font-extrabold text-navy-900 mt-1.5 tracking-tight">{value}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
          {trend && (
            <p className="text-xs font-semibold text-teal-600 mt-1.5">{trend}</p>
          )}
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl border ${accents[accent] || accents.teal}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
