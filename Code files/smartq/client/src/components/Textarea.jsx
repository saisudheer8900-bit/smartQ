import React from 'react';

const Textarea = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  rows = 3,
  className = '',
  ...props
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={`w-full bg-white border ${
          error
            ? 'border-rose-400 focus:ring-rose-500'
            : 'border-slate-300 focus:ring-teal-500 focus:border-teal-500'
        } text-slate-800 placeholder-slate-400 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 transition-all duration-150 resize-none`}
        {...props}
      />
      {error && <span className="text-xs text-rose-600 mt-1 block">{error}</span>}
    </div>
  );
};

export default Textarea;
