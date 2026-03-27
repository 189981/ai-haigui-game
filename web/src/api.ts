import type { TStory } from './types'

export type Story = TStory

// 使用相对路径，配合 Vite proxy 转发到后端，避免开发环境跨域
const BACKEND_CHAT_URL = import.meta.env.VITE_AI_API_URL || '/api/chat'

function normalizeAnswer(raw: string): string {
  const trimmed = raw.trim()

  // 先去掉常见的前后包装，比如“回答：是”、“AI：否”
  const cleaned = trimmed
    .replace(/^[:：\s]+/, '')
    .replace(/[:：\s]+$/, '')

  // 只取第一个非空行
  const firstLine = cleaned.split('\n').map((l) => l.trim())[0] ?? ''

  if (firstLine === '是' || firstLine === '否' || firstLine === '无关') {
    return firstLine
  }

  // 宽松匹配前缀中包含关键词的情况，如“是的”、“无关紧要”
  if (firstLine.startsWith('是')) return '是'
  if (firstLine.startsWith('否') || firstLine.startsWith('不')) return '否'
  if (firstLine.startsWith('无关')) return '无关'

  throw new Error(
    'AI 未按规则回答（必须只返回「是」「否」「无关」）。请尝试换一种可以用是/否/无关回答的问法。',
  )
}

export async function askAI(question: string, story: Story): Promise<string> {
  const userQuestion = question.trim()
  if (!userQuestion) {
    throw new Error('问题不能为空，请输入后再发送。')
  }

  const controller = new AbortController()
  // 与后端 Kimi 超时（约 60s）对齐，避免前端先断而后端仍在处理
  const timeoutId = window.setTimeout(() => controller.abort(), 65000)

  try {
    let response: Response
    try {
      response = await fetch(BACKEND_CHAT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: userQuestion, story }),
        signal: controller.signal,
      })
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('连接后端超时，请稍后重试。')
      }
      throw new Error('无法连接到后端服务，请检查网络或稍后重试。')
    }

    if (!response.ok) {
      const text = await response.text().catch(() => '')
      let backendError: string | null = null
      const trimmed = text.trim()
      if (trimmed.startsWith('{')) {
        try {
          const parsed = JSON.parse(text) as { error?: string }
          if (typeof parsed?.error === 'string' && parsed.error.trim()) {
            backendError = parsed.error.trim()
          }
        } catch {
          /* 非合法 JSON 时忽略 */
        }
      }
      if (backendError) {
        throw new Error(backendError)
      }
      throw new Error(
        `后端服务返回错误状态码：${response.status}${
          text ? `，详情：${text}` : ''
        }`,
      )
    }

    const data = (await response.json().catch(() => ({}))) as
      | { success?: boolean; answer?: string; error?: string }
      | string

    const raw = typeof data === 'string' ? data : data.answer ?? ''

    if (!raw) {
      // 后端可能返回 {success:false,error:'...'} 或其它格式
      if (typeof data !== 'string' && data?.error) {
        throw new Error(data.error)
      }
      throw new Error('AI 响应格式不正确，未找到答案字段。')
    }

    return normalizeAnswer(String(raw))
  } finally {
    window.clearTimeout(timeoutId)
  }
}

