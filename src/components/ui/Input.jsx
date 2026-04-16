import { forwardRef } from 'react'

export const Input = forwardRef(function Input(
  { label, error, icon: Icon, className = '', id, ...props },
  ref
) {
  const inputId = id || props.name

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-2 block text-sm font-semibold text-ink"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/40"
            strokeWidth={2}
          />
        )}
        <input
          ref={ref}
          id={inputId}
          className={`h-14 w-full rounded-pill border border-black/5 bg-white px-6 text-sm font-medium text-ink placeholder:text-ink/40 transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 ${
            Icon ? 'pl-12' : ''
          } ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-2 pl-2 text-xs font-medium text-red-500">{error}</p>
      )}
    </div>
  )
})
