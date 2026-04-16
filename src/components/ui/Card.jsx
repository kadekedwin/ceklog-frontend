export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-3xl bg-white p-8 shadow-[0_4px_32px_-8px_rgba(11,11,20,0.08)] ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
