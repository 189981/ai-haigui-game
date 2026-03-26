/** 结构化聊天错误，便于 UI 展示（标题 + 说明 + 可执行建议） */
export type TFormattedChatError = {
  title: string
  detail: string
  hint?: string
}

function normalizeMessage(raw: unknown): string {
  if (raw instanceof Error) return raw.message
  if (typeof raw === 'string') return raw
  return '发生未知错误，请稍后再试。'
}

/**
 * 把技术型报错文案转成玩家能看懂的话，并给出下一步建议。
 */
export function formatChatError(raw: unknown): TFormattedChatError {
  const msg = normalizeMessage(raw)

  if (
    /无法连接|Failed to fetch|NetworkError|ECONNREFUSED|Load failed|网络/i.test(
      msg,
    )
  ) {
    return {
      title: '连不上后端服务',
      detail: '页面无法和本机的游戏服务器通信。',
      hint: '请在项目根目录运行一次 npm run dev（会同时启动网页和接口），或另开一个终端执行 npm start / npm run server，再刷新本页重试。',
    }
  }

  if (/超时|AbortError|abort/i.test(msg)) {
    return {
      title: '等待超时',
      detail: 'AI 在设定时间内没有返回完整结果。',
      hint: '可能是网络较慢或服务繁忙，可稍等几秒再点「重新发送」或换一个问题试试。',
    }
  }

  if (/502|503|上游服务暂时不可用|Bad Gateway/i.test(msg)) {
    return {
      title: 'AI 服务暂时不可用',
      detail: '模型服务返回了临时错误，不一定是你操作的问题。',
      hint: '请隔一会儿再试；若多次失败，可检查 .env 里的密钥与网络，或稍晚再玩。',
    }
  }

  if (/KIMI_API_KEY|未配置.*密钥|API Key|401|403|Unauthorized|invalid.*key/i.test(msg)) {
    return {
      title: '身份验证失败',
      detail: '服务器没有正确配置可用的 AI 密钥，或密钥已失效。',
      hint: '需要开发者在根目录 .env 中配置 KIMI_API_KEY 并重启后端（小白可转给帮你搭环境的人）。',
    }
  }

  if (/未按规则回答|是.?否.?无关/i.test(msg)) {
    return {
      title: 'AI 回答格式不符合规则',
      detail: '本轮模型没有只回答「是 / 否 / 无关」，游戏无法继续判题。',
      hint: '请把问题改得更像「是不是」「有没有」「会不会」这类能用是或否回答的问法。',
    }
  }

  if (/未返回有效内容|响应格式不正确|未找到答案/i.test(msg)) {
    return {
      title: '没有拿到有效回答',
      detail: '请求走通了，但返回内容为空或格式异常。',
      hint: '可重试同一问题；仍不行时多半是模型侧异常，稍后再试。',
    }
  }

  if (/后端服务返回错误状态码/i.test(msg)) {
    return {
      title: '服务器报错',
      detail: msg,
      hint: '请看终端里后端窗口的红色日志，或把详情发给维护项目的人排查。',
    }
  }

  return {
    title: '出了一点问题',
    detail: msg,
    hint: '可以稍后再试，或检查网络与后端是否在运行。',
  }
}
