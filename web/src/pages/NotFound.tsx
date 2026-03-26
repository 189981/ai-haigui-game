import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <main className="min-h-screen min-h-[100dvh] bg-slate-900 text-slate-100 safe-area-px">
      <div className="mx-auto max-w-3xl px-4 py-16 pb-[max(4rem,env(safe-area-inset-bottom))]">
        <div className="text-amber-400 tracking-[0.25em] text-xs">404</div>
        <h1 className="mt-2 text-2xl font-semibold">页面不存在</h1>
        <p className="mt-3 text-sm text-slate-300">
          你访问的地址不存在，返回大厅继续推理吧。
        </p>
        <Link
          to="/"
          className="inline-flex mt-6 min-h-11 items-center rounded-lg px-4 py-2.5 bg-amber-400 text-slate-950 shadow-lg hover:bg-amber-300 active:scale-[0.98] transition"
        >
          返回大厅
        </Link>
      </div>
    </main>
  )
}

