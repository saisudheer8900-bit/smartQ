import React from 'react';

const Card = ({ children, className = '', title, subtitle, action, footer, noPadding = false }) => {
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200/90 shadow-card transition-shadow duration-200 hover:shadow-card-hover overflow-hidden ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between gap-4 bg-white">
          <div>
            {title && <h3 className="text-base font-bold text-navy-900">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-6'}>{children}</div>
      {footer && (
        <div className="border-t border-slate-100 px-6 py-3.5 bg-slate-50/70">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
