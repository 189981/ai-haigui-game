import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Message } from '../components/Message'
import { STORIES } from '../data/stories'
import type { TMessage } from '../types'

type TLocationState = {
  questionCount?: number
  messages?: TMessage[]
}

export function Result() {
  const navigate = useNavigate()
  const { storyId, id } = useParams()
  const location = useLocation()
  const state = (location.state ?? {}) as TLocationState

  const [reveal, setReveal] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setReveal(true), 30)
    return () => window.clearTimeout(t)
  }, [])

  const currentId = storyId ?? id
  const story = useMemo(() => STORIES.find((s) => s.id === currentId), [currentId])
  const history = Array.isArray(state.messages) ? state.messages : []

  if (!story) {
    return (
      <main className="min-h-screen min-h-[100dvh] bg-slate-900 text-slate-100 safe-area-px">
        <div className="mx-auto max-w-3xl px-4 py-10">
          <h1 className="text-2xl font-semibold">未找到该剧本</h1>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 rounded-lg px-4 py-2 bg-amber-400 text-slate-950 shadow-lg"
          >
            返回大厅
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="relative min-h-screen min-h-[100dvh] bg-slate-900 text-slate-100 overflow-hidden safe-area-px">
      <div
        className={[
          'pointer-events-none absolute inset-0 transition-opacity duration-700',
          reveal ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-black/70" />
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 sm:px-5 py-8 sm:py-10 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <header>
          <div className="text-amber-400 tracking-[0.25em] text-xs">
            真相揭晓
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-semibold">
            {story.title}
          </h1>
          {typeof state.questionCount === 'number' ? (
            <p className="mt-2 text-sm text-slate-300">
              你的提问次数：{state.questionCount}
            </p>
          ) : null}
        </header>

        <section
          className={[
            'mt-6 rounded-lg shadow-lg bg-slate-900/70 ring-1 ring-amber-400/30 p-5 backdrop-blur-sm',
            'transition duration-700',
            reveal ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3',
          ].join(' ')}
        >
          <div className="text-xs text-amber-400 tracking-widest">汤底</div>
          <p className="mt-3 whitespace-pre-wrap text-slate-200 leading-relaxed text-[15px] sm:text-base">
            {story.bottom}
          </p>
        </section>

        {history.length > 0 ? (
          <section
            className={[
              'mt-6 rounded-lg shadow-lg bg-slate-900/60 ring-1 ring-slate-700/60 overflow-hidden',
              'transition duration-700 delay-100',
              reveal ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3',
            ].join(' ')}
          >
            <div className="px-5 py-4 border-b border-slate-700/60">
              <div className="text-xs text-amber-400 tracking-widest">
                对话回放（可选）
              </div>
              <div className="mt-1 text-sm text-slate-300">
                下面是本局对话记录（仅供复盘）。
              </div>
            </div>
            <div className="max-h-[min(40dvh,24rem)] overflow-auto p-4 space-y-3">
              {history.map((m) => (
                <Message key={m.id} message={m} />
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-8 flex gap-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="min-h-11 rounded-lg px-5 py-2.5 bg-amber-400 text-slate-950 shadow-lg hover:bg-amber-300 active:scale-[0.98] transition"
          >
            再来一局
          </button>
        </div>
      </div>
    </main>
  )
}

