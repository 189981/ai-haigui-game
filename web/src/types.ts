/** 聊天请求是否在等待 AI（用于禁用输入、按钮加载态） */
export type TChatSubmissionPhase = 'idle' | 'awaiting_ai'

export type TDifficulty = 'easy' | 'medium' | 'hard'

export type TStory = {
  id: string
  title: string
  difficulty: TDifficulty
  surface: string
  bottom: string
  tags: string[]
}

export type TMessageRole = 'user' | 'assistant'

/** AI 气泡状态：等待回复 / 已成功 / 本轮失败 */
export type TAssistantDeliveryStatus = 'pending' | 'complete' | 'failed'

export type TMessage = {
  id: string
  role: TMessageRole
  content: string
  timestamp: number
  /** 仅 assistant 消息使用，用于加载态与失败态样式 */
  deliveryStatus?: TAssistantDeliveryStatus
}

