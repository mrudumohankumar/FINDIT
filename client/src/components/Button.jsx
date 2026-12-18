import { forwardRef } from 'react';

const variants = {
  primary: 'bg-navy text-white shadow-soft hover:bg-black active:scale-[0.98]',
  indigo: 'bg-indigo-600 text-white shadow-soft hover:bg-indigo-700 active:scale-[0.98]',
  outline: 'border border-slate-200 bg-white text-text hover:bg-slate-50 active:scale-[0.98]',
  ghost: 'text-muted hover:bg-slate-100 hover:text-text active:scale-[0.98]',
  danger: 'bg-red-500 text-white hover:bg-red-600 active:scale-[0.98]',
  success: 'bg-emerald-500 text-white hover:bg-emerald-600 active:scale-[0.98]',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

const Button = forwardRef(({ className = '', variant = 'primary', size = 'md', children, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={`btn ${variants[variant]} ${sizes[size]} rounded-xl font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

Button.displayName = 'Button';
export default Button;
