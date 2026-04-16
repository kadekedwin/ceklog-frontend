import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 bg-slate-50 text-slate-900">
      <h1 className="text-4xl font-bold tracking-tight">ceklog-frontend</h1>
      <p className="text-slate-600">
        React 19 · Vite 6 · Tailwind CSS 4
      </p>
      <button
        onClick={() => setCount((c) => c + 1)}
        className="rounded-lg bg-slate-900 px-4 py-2 text-white hover:bg-slate-700 transition"
      >
        Count is {count}
      </button>
    </main>
  )
}

export default App
