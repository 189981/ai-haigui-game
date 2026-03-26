import type { TMessage } from '../types'

export type TMessageProps = {
  message: TMessage
  /** 列表中越靠后略延迟，形成错落入场 */
  animationDelayMs?: number
}

export function Message({ message, animationDelayMs = 0 }: TMessageProps) {
  const isUser = message.role === 'user'
  const isPending =
    !isUser &&
    (message.deliveryStatus === 'pending' ||
      message.content.trim() === '思考中…')
  const isFailed = !isUser && message.deliveryStatus === 'failed'

  return (
    <div
      className={`flex animate-message-in ${isUser ? 'justify-end' : 'justify-start'}`}
      style={
        animationDelayMs
          ? { animationDelay: `${animationDelayMs}ms` }
          : undefined
      }
    >
      <div
        className={`flex items-end gap-2 max-w-[min(100%,28rem)] ${
          isUser ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <div
          className={[
            'h-9 w-9 sm:h-8 sm:w-8 shrink-0 rounded-full flex items-center justify-center text-xs font-semibold shadow-md ring-1 transition-transform active:scale-95',
            isUser
              ? 'bg-amber-400/20 text-amber-200 ring-amber-400/40'
              : isFailed
                ? 'bg-rose-500/15 text-rose-200 ring-rose-400/35'
                : 'bg-slate-800 text-amber-300 ring-slate-600',
          ].join(' ')}
          aria-hidden="true"
        >
          {isUser ? '你' : 'AI'}
        </div>

        <div
          className={[
            'min-w-0 rounded-lg shadow-lg px-3 py-2.5 sm:py-2 text-sm sm:text-sm leading-relaxed ring-1 transition will-change-transform',
            'hover:-translate-y-0.5',
            isUser
              ? 'bg-amber-400/15 text-amber-100 ring-amber-400/30'
              : isFailed
                ? 'bg-rose-950/50 text-rose-100 ring-rose-500/40'
                : isPending
                  ? 'bg-slate-800/80 text-slate-100 ring-amber-400/25 relative overflow-hidden'
                  : 'bg-slate-800/70 text-slate-100 ring-slate-700/60',
          ].join(' ')}
        >
          {isPending ? (
            <span
              className="inline-flex items-center gap-2"
              aria-live="polite"
              aria-busy="true"
            >
              <span className="shimmer-text">思考中</span>
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="typing-dot" />
                <span className="typing-dot typing-dot-delay-1" />
                <span className="typing-dot typing-dot-delay-2" />
              </span>
            </span>
          ) : (
            <span className="break-words whitespace-pre-wrap">
              {message.content}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
