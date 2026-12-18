import React from 'react';

const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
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
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`w-full bg-white border ${
          error
            ? 'border-rose-400 focus:ring-rose-500'
            : 'border-slate-300 focus:ring-teal-500 focus:border-teal-500'
        } text-slate-800 placeholder-slate-400 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 transition-all duration-150`}
        {...props}
      />
      {error && <span className="text-xs text-rose-600 mt-1 block">{error}</span>}
    </div>
  );
};

export default Input;
