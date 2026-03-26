import { GameCard } from '../components/GameCard'
import { STORIES } from '../data/stories'

export function Home() {
  return (
    <main className="min-h-screen min-h-[100dvh] bg-slate-900 text-slate-100 safe-area-px">
      <div className="mx-auto max-w-5xl px-4 sm:px-5 py-8 sm:py-10 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <header className="flex flex-col gap-3 animate-fade-up">
          <div className="text-amber-400 tracking-[0.25em] text-xs">
            AI 海龟汤
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold leading-tight">
            游戏大厅
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
            选择一个剧本开始推理。你只能通过提问让 AI 回答「是 / 否 / 无关」来还原真相。
          </p>
        </header>

        <section className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {STORIES.map((s, index) => (
            <div
              key={s.id}
              className="animate-message-in"
              style={{ animationDelay: `${Math.min(index * 55, 220)}ms` }}
            >
              <GameCard story={s} />
            </div>
          ))}
        </section>
      </div>
    </main>
  )
}
