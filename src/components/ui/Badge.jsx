// src/components/ui/Badge.jsx
const VARIANTS = {
  success: 'badge-success',
  warning: 'badge-warning',
  danger:  'badge-danger',
  info:    'badge-info',
  neutral: 'badge-neutral',
};

export default function Badge({ children, variant = 'neutral', dot = true, className = '', ...props }) {
  return (
    <span className={`badge ${VARIANTS[variant] || ''} ${className}`} {...props}>
      {dot && <span className="badge-dot"/>}
      {children}
    </span>
  );
}

// ── Convenience exports ────────────────────────────────────
export const StudentStatusBadge = ({ status }) => {
  const map = {
    active:    { variant: 'success', label: 'نشط'    },
    inactive:  { variant: 'warning', label: 'موقوف'  },
    graduated: { variant: 'info',    label: 'متخرج'  },
  };
  const { variant, label } = map[status] || { variant: 'neutral', label: status };
  return <Badge variant={variant}>{label}</Badge>;
};

export const AttendanceBadge = ({ status }) => {
  const map = {
    present: { variant: 'success', label: 'حاضر'   },
    absent:  { variant: 'danger',  label: 'غائب'   },
    late:    { variant: 'warning', label: 'متأخر'  },
  };
  const { variant, label } = map[status] || { variant: 'neutral', label: status };
  return <Badge variant={variant}>{label}</Badge>;
};

export const PaymentStatusBadge = ({ status }) => {
  const map = {
    paid:    { variant: 'success', label: 'مدفوع كامل' },
    partial: { variant: 'warning', label: 'جزئي'       },
    unpaid:  { variant: 'danger',  label: 'لم يُسدَّد'  },
  };
  const { variant, label } = map[status] || { variant: 'neutral', label: status };
  return <Badge variant={variant}>{label}</Badge>;
};
