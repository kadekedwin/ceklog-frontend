import { forwardRef, useMemo } from 'react'

const POPULAR_TIMEZONES = [
  { value: 'Asia/Jakarta', label: 'WIB — Asia/Jakarta' },
  { value: 'Asia/Pontianak', label: 'WIB — Asia/Pontianak' },
  { value: 'Asia/Makassar', label: 'WITA — Asia/Makassar' },
  { value: 'Asia/Jayapura', label: 'WIT — Asia/Jayapura' },
]

function getAllTimezones() {
  try {
    return Intl.supportedValuesOf('timeZone')
  } catch {
    return []
  }
}

export const TimezoneSelect = forwardRef(function TimezoneSelect(
  { label, error, className = '', id, ...props },
  ref
) {
  const inputId = id || props.name

  const allTimezones = useMemo(() => getAllTimezones(), [])

  const otherTimezones = useMemo(() => {
    const popularValues = new Set(POPULAR_TIMEZONES.map((t) => t.value))
    return allTimezones.filter((tz) => !popularValues.has(tz))
  }, [allTimezones])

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
      <select
        ref={ref}
        id={inputId}
        className={`w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm font-medium text-ink outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 ${
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''
        } ${className}`}
        {...props}
      >
        <optgroup label="Indonesia">
          {POPULAR_TIMEZONES.map((tz) => (
            <option key={tz.value} value={tz.value}>
              {tz.label}
            </option>
          ))}
        </optgroup>
        <optgroup label="Lainnya">
          {otherTimezones.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </optgroup>
      </select>
      {error && (
        <p className="mt-1.5 text-sm font-medium text-red-500">{error}</p>
      )}
    </div>
  )
})
