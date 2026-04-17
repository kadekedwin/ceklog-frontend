import { forwardRef } from 'react'

export const Textarea = forwardRef(function Textarea(
  { label, error, className = '', id, rows = 3, ...props },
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
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={`w-full resize-none rounded-3xl border border-black/5 bg-white px-6 py-4 text-sm font-medium text-ink placeholder:text-ink/40 transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
            : ''
        } ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-2 pl-2 text-xs font-medium text-red-500">{error}</p>
      )}
    </div>
  )
})
