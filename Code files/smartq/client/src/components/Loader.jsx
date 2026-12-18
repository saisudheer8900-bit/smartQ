import React from 'react';

const Loader = ({ size = 'md', text = '' }) => {
  const sizeClasses = {
    sm: 'h-5 w-5 border-2',
    md: 'h-9 w-9 border-[3px]',
    lg: 'h-14 w-14 border-4',
  };

  return (
    <div className="flex flex-col justify-center items-center gap-3">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} animate-spin rounded-full border-teal-600 border-t-transparent`}
      />
      {text && <p className="text-xs font-medium text-slate-500">{text}</p>}
    </div>
  );
};

export default Loader;
