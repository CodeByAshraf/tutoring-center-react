// src/components/ui/Button.jsx
import { forwardRef } from 'react';

const VARIANTS = {
  primary:   'btn-primary',
  secondary: 'btn-secondary',
  danger:    'btn-danger',
  ghost:     'btn-ghost',
  link:      'btn-link',
};

const SIZES = {
  xs: 'btn-xs',
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

const Button = forwardRef(function Button(
  { children, variant = 'secondary', size = 'md', className = '', loading = false, disabled = false, icon, iconPosition = 'right', fullWidth = false, ...props },
  ref
) {
  const classes = [
    'btn',
    VARIANTS[variant] || '',
    SIZES[size]       || '',
    fullWidth ? 'btn-full' : '',
    loading   ? 'btn-loading' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      ref={ref}
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span style={{
          width: 12, height: 12, borderRadius: '50%',
          border: '2px solid currentColor',
          borderTopColor: 'transparent',
          animation: 'spin 0.7s linear infinite',
          display: 'inline-block', flexShrink: 0,
        }}/>
      )}
      {!loading && icon && iconPosition === 'right' && (
        <span style={{ display:'flex', alignItems:'center', flexShrink:0, fontSize:14 }}>{icon}</span>
      )}
      {children}
      {!loading && icon && iconPosition === 'left' && (
        <span style={{ display:'flex', alignItems:'center', flexShrink:0, fontSize:14 }}>{icon}</span>
      )}
    </button>
  );
});

Button.displayName = 'Button';
export default Button;
