import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export function Modal({ open, onClose, title, children }) {
  const overlayRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose()
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 px-4 backdrop-blur-sm"
    >
      <div className="flex w-full max-w-lg flex-col rounded-[2rem] bg-white py-6 shadow-[0_8px_40px_-8px_rgba(11,11,20,0.2)] sm:py-8" style={{ maxHeight: 'calc(100vh - 6rem)' }}>
        <div className="mb-6 flex shrink-0 items-center justify-between px-6 sm:px-8">
          <h2 className="text-xl font-extrabold text-ink">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-ink/40 transition-colors hover:bg-cream hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-2 sm:px-8">
          {children}
        </div>
      </div>
    </div>
  )
}
