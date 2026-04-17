export function Table({ children, className = '' }) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  )
}

export function Thead({ children }) {
  return (
    <thead>
      <tr className="border-b border-black/5 text-xs font-bold uppercase tracking-wide text-ink/40">
        {children}
      </tr>
    </thead>
  )
}

export function Th({ children, className = '' }) {
  return (
    <th className={`px-4 py-3 font-bold ${className}`}>{children}</th>
  )
}

export function Tbody({ children }) {
  return <tbody className="divide-y divide-black/5">{children}</tbody>
}

export function Tr({ children, className = '' }) {
  return (
    <tr className={`transition-colors hover:bg-cream/60 ${className}`}>
      {children}
    </tr>
  )
}

export function Td({ children, className = '' }) {
  return (
    <td className={`px-4 py-3.5 font-medium text-ink/80 ${className}`}>
      {children}
    </td>
  )
}
