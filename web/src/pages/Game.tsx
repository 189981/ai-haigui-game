import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChatBox } from '../components/ChatBox'
import { STORIES } from '../data/stories'
import type { TChatSubmissionPhase, TMessage } from '../types'
import { askAI } from '../api'
import {
  formatChatError,
  type TFormattedChatError,
} from '../utils/chatErrors'

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

type TGameStatus = 'in_progress' | 'ended'

export function Game() {
  const navigate = useNavigate()
  const { storyId, id } = useParams()
  const currentId = storyId ?? id
  const story = useMemo(
    () => STORIES.find((s) => s.id === currentId),
    [currentId],
  )

  const [messages, setMessages] = useState<TMessage[]>([])
  const [submissionPhase, setSubmissionPhase] =
    useState<TChatSubmissionPhase>('idle')
  const [status, setStatus] = useState<TGameStatus>('in_progress')
  const [formattedError, setFormattedError] =
    useState<TFormattedChatError | null>(null)
  /** 用于在报错后把上一句问题填回输入框（tick 保证同文案也能再次触发） */
  const [inputRestore, setInputRestore] = useState<{
    tick: number
    text: string
  } | null>(null)

  const isAwaitingAi = submissionPhase === 'awaiting_ai'

  const questionCount = Math.floor(
    messages.filter((m) => m.role === 'user').length,
  )

  if (!story) {
    return (
      <main className="min-h-screen bg-slate-900 text-slate-100 safe-area-px">
        <div className="mx-auto max-w-3xl px-4 py-10">
          <h1 className="text-2xl font-semibold">未找到该剧本</h1>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 min-h-11 rounded-lg px-4 py-2.5 bg-amber-400 text-slate-950 shadow-lg active:scale-[0.98] transition-transform"
          >
            返回大厅
          </button>
        </div>
      </main>
    )
  }

  async function handleSend(text: string) {
    if (!story || isAwaitingAi || status !== 'in_progress') return
    setFormattedError(null)

    const trimmed = text.trim()
    const now = Date.now()
    const userMsg: TMessage = {
      id: createId(),
      role: 'user',
      content: trimmed,
      timestamp: now,
    }
    const assistantId = createId()
    const placeholderMsg: TMessage = {
      id: assistantId,
      role: 'assistant',
      content: '思考中…',
      timestamp: now + 1,
      deliveryStatus: 'pending',
    }

    setMessages((prev) => [...prev, userMsg, placeholderMsg])
    setSubmissionPhase('awaiting_ai')

    try {
      const answer = await askAI(trimmed, story)
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: answer || '无关',
                deliveryStatus: 'complete',
              }
            : m,
        ),
      )
    } catch (error) {
      setFormattedError(formatChatError(error))
      setInputRestore({ tick: Date.now(), text: trimmed })
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: '本轮未收到有效回复',
                deliveryStatus: 'failed',
              }
            : m,
        ),
      )
    } finally {
      setSubmissionPhase('idle')
    }
  }

  function handleGiveUp() {
    if (!story) return
    setStatus('ended')
    navigate(`/result/${story.id}`, {
      state: {
        questionCount,
        messages,
      },
    })
  }

  function handleEndGame() {
    setStatus('ended')
    navigate('/')
  }

  return (
    <main className="min-h-screen min-h-[100dvh] bg-slate-900 text-slate-100 safe-area-px">
      <div className="mx-auto max-w-5xl px-4 sm:px-5 py-6 sm:py-8 flex flex-col gap-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <header className="flex flex-col gap-3 animate-fade-up">
          <div className="text-amber-400 tracking-[0.25em] text-xs">
            游戏推理
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold leading-snug">
            {story.title}
          </h1>
          <div className="rounded-lg shadow-lg bg-slate-900/60 ring-1 ring-slate-700/60 p-4 transition-shadow hover:shadow-amber-900/10">
            <div className="text-xs text-amber-400 tracking-widest">汤面</div>
            <p className="mt-2 text-slate-200 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
              {story.surface}
            </p>
          </div>
        </header>

        <section className="flex-1 min-h-0">
          <ChatBox
            messages={messages}
            onSend={handleSend}
            disabled={isAwaitingAi || status !== 'in_progress'}
            submissionPhase={submissionPhase}
            formattedError={formattedError}
            onClearError={() => setFormattedError(null)}
            inputRestore={inputRestore}
            onInputRestoreConsumed={() => setInputRestore(null)}
          />
        </section>

        <footer className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-400">
          <span className="order-2 sm:order-1 text-center sm:text-left">
            提问次数：{questionCount}
            <span className="mx-2 text-slate-600">·</span>
            状态：{status === 'in_progress' ? '进行中' : '已结束'}
            {isAwaitingAi ? (
              <>
                <span className="mx-2 text-slate-600">·</span>
                <span className="text-amber-400/90">AI 思考中…</span>
              </>
            ) : null}
          </span>
          <div className="order-1 sm:order-2 flex flex-col sm:flex-row gap-2 sm:justify-end">
            <button
              type="button"
              onClick={handleGiveUp}
              className="min-h-11 rounded-lg px-4 py-2.5 text-sm bg-slate-800 text-slate-100 ring-1 ring-slate-700/60 hover:ring-amber-400/60 shadow-lg transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
              disabled={isAwaitingAi}
            >
              查看汤底
            </button>
            <button
              type="button"
              onClick={handleEndGame}
              className="min-h-11 rounded-lg px-4 py-2.5 text-sm bg-slate-800 text-slate-100 ring-1 ring-slate-700/60 hover:ring-amber-400/60 shadow-lg transition active:scale-[0.98]"
            >
              结束游戏
            </button>
          </div>
        </footer>
      </div>
    </main>
  )
}
