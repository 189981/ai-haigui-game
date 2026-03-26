import { useEffect, useMemo, useRef, useState } from 'react'
import type { TChatSubmissionPhase, TMessage } from '../types'
import type { TFormattedChatError } from '../utils/chatErrors'
import { Message } from './Message'

export type TChatBoxProps = {
  messages: TMessage[]
  onSend: (text: string) => void
  disabled?: boolean
  submissionPhase?: TChatSubmissionPhase
  formattedError?: TFormattedChatError | null
  onClearError?: () => void
  /** 出错后把该文本写回输入框（tick 变化即触发） */
  inputRestore?: { tick: number; text: string } | null
  onInputRestoreConsumed?: () => void
}

const SUGGESTIONS = [
  '他/她是死了吗？',
  '故事发生在夜里吗？',
  '有第三个人在场吗？',
  '这是意外导致的吗？',
] as const

export function ChatBox({
  messages,
  onSend,
  disabled,
  submissionPhase = 'idle',
  formattedError,
  onClearError,
  inputRestore,
  onInputRestoreConsumed,
}: TChatBoxProps) {
  const [text, setText] = useState('')
  const listRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const lastRestoreTick = useRef<number>(0)

  const awaitingAi = submissionPhase === 'awaiting_ai'

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, formattedError])

  useEffect(() => {
    if (!inputRestore || inputRestore.tick === lastRestoreTick.current) return
    lastRestoreTick.current = inputRestore.tick
    setText(inputRestore.text)
    onInputRestoreConsumed?.()
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [inputRestore, onInputRestoreConsumed])

  const canSend = useMemo(() => {
    return !disabled && text.trim().length > 0
  }, [disabled, text])

  function handleSubmit() {
    if (!canSend) return
    onSend(text.trim())
    setText('')
  }

  return (
    <div className="rounded-lg shadow-lg bg-slate-900/60 ring-1 ring-slate-700/60 overflow-hidden flex flex-col min-h-[min(70dvh,32rem)] sm:min-h-[65dvh] max-h-[calc(100dvh-12rem)] sm:max-h-[calc(100dvh-10rem)]">
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4 space-y-3 scroll-smooth"
      >
        {formattedError ? (
          <div
            role="alert"
            className="animate-message-in rounded-lg bg-rose-500/10 ring-1 ring-rose-500/35 px-3 py-3 sm:px-4 text-sm text-rose-100 flex flex-col gap-2"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-2 min-w-0">
                <span
                  className="shrink-0 mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/40"
                  aria-hidden="true"
                >
                  !
                </span>
                <div className="min-w-0">
                  <div className="font-semibold text-rose-50">
                    {formattedError.title}
                  </div>
                  <p className="mt-1 text-rose-100/90 leading-relaxed break-words">
                    {formattedError.detail}
                  </p>
                  {formattedError.hint ? (
                    <p className="mt-2 text-xs text-rose-200/80 leading-relaxed border-l-2 border-rose-400/50 pl-2">
                      建议：{formattedError.hint}
                    </p>
                  ) : null}
                </div>
              </div>
              {onClearError ? (
                <button
                  type="button"
                  onClick={onClearError}
                  className="shrink-0 min-h-9 min-w-9 rounded-lg text-xs bg-slate-900/50 ring-1 ring-rose-400/40 hover:bg-slate-900/80 transition active:scale-95"
                >
                  关闭
                </button>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                className="min-h-10 rounded-lg px-3 text-xs sm:text-sm bg-rose-500/20 ring-1 ring-rose-400/40 hover:bg-rose-500/30 transition active:scale-[0.98]"
                onClick={() => inputRef.current?.focus()}
              >
                去修改问题
              </button>
            </div>
          </div>
        ) : null}

        {messages.length === 0 ? (
          <div className="animate-message-in rounded-lg bg-slate-900/40 ring-1 ring-slate-700/60 p-4">
            <div className="text-xs text-amber-400 tracking-widest">提示</div>
            <div className="mt-2 text-sm text-slate-300 leading-relaxed">
              从一个「是/否」问题开始更容易推进推理。AI 只会回答「是 / 否 / 无关」。
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={disabled}
                  onClick={() => setText(s)}
                  className="min-h-10 rounded-lg px-3 py-2 text-xs sm:text-sm bg-slate-800/70 text-slate-200 ring-1 ring-slate-700/60 hover:ring-amber-400/60 hover:-translate-y-0.5 active:scale-[0.98] transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {messages.map((m, i) => (
          <Message
            key={m.id}
            message={m}
            animationDelayMs={Math.min(i * 40, 200)}
          />
        ))}
      </div>

      <div className="sticky bottom-0 z-10 border-t border-slate-700/60 p-3 sm:p-3 bg-slate-950/95 backdrop-blur-sm pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-2 items-stretch sm:items-center">
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit()
              }
            }}
            placeholder={
              awaitingAi ? 'AI 正在思考…' : '输入你的问题，按回车发送…'
            }
            disabled={disabled}
            className="flex-1 min-w-0 min-h-11 rounded-lg bg-slate-950/60 text-slate-100 text-base placeholder:text-slate-500 ring-1 ring-slate-700/60 focus:outline-none focus:ring-2 focus:ring-amber-400/50 px-3 py-2.5 transition"
            autoComplete="off"
            enterKeyHint="send"
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSend}
            className="min-h-11 shrink-0 rounded-lg px-4 sm:px-5 font-medium shadow-lg bg-amber-400 text-slate-950 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-amber-300 active:scale-[0.98] transition inline-flex items-center justify-center gap-2"
          >
            {awaitingAi ? (
              <svg
                className="h-4 w-4 animate-spin shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  d="M22 12a10 10 0 0 1-10 10"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            ) : null}
            <span className="whitespace-nowrap">
              {awaitingAi ? '等待中' : '发送'}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
