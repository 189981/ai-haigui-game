import { useNavigate } from 'react-router-dom'
import type { TDifficulty, TStory } from '../types'

const DIFFICULTY_LABEL: Record<TDifficulty, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
}

const DIFFICULTY_CLASS: Record<TDifficulty, string> = {
  easy: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
  medium: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30',
  hard: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30',
}

export type TGameCardProps = {
  story: TStory
}

export function GameCard({ story }: TGameCardProps) {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      onClick={() => navigate(`/game/${story.id}`)}
      className="group w-full text-left rounded-lg shadow-lg bg-slate-900/60 ring-1 ring-slate-700/60 hover:ring-amber-400/60 hover:bg-slate-900/80 active:scale-[0.99] transition-all duration-200 p-4 min-h-[4.5rem]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-slate-100 font-semibold tracking-wide truncate">
            {story.title}
          </h3>
          <p className="mt-2 text-sm text-slate-300 line-clamp-2">
            {story.surface}
          </p>
        </div>
        <span
          className={`shrink-0 inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${DIFFICULTY_CLASS[story.difficulty]}`}
        >
          {DIFFICULTY_LABEL[story.difficulty]}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {story.tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center rounded-md bg-slate-800/60 text-slate-300 px-2 py-1 text-xs ring-1 ring-slate-700/50"
          >
            {tag}
          </span>
        ))}
      </div>
    </button>
  )
}

