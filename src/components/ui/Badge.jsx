const variants = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  yellow: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  gray: 'bg-black/5 text-ink/70 border-black/5',
}

export function Badge({ variant = 'gray', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-pill border px-3 py-1 text-xs font-bold ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

const STATUS_VARIANT = {
  present: 'green',
  late: 'amber',
  absent: 'red',
  leave: 'blue',
}

export function StatusBadge({ status }) {
  const labels = {
    present: 'Hadir',
    late: 'Terlambat',
    absent: 'Absen',
    leave: 'Izin',
  }
  return (
    <Badge variant={STATUS_VARIANT[status] || 'gray'}>
      {labels[status] || status}
    </Badge>
  )
}
