const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const axios = require('axios');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const pkg = require('./package.json');

const app = express();
const PORT = process.env.PORT || 3000;

/** 统一失败响应（前端可依赖 success / error / code / requestId） */
function sendError(res, req, httpStatus, code, message) {
  return res.status(httpStatus).json({
    success: false,
    error: message,
    code,
    requestId: req.requestId,
  });
}

/** 为每个请求生成 ID，写入响应头，便于日志与客户端对齐 */
function requestContextMiddleware(req, res, next) {
  const id = crypto.randomBytes(6).toString('hex');
  req.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
}

/** 请求结束时打一行访问日志（不记录密钥、不默认记录玩家原话） */
function requestLoggerMiddleware(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    const line = `[${new Date().toISOString()}] ${req.requestId} ${req.method} ${req.originalUrl} → ${res.statusCode} ${ms}ms`;
    if (res.statusCode >= 500) {
      console.error(line);
    } else {
      console.log(line);
    }
  });
  next();
}

app.use(requestContextMiddleware);
app.use(requestLoggerMiddleware);

app.use(
  cors({
    origin: '*',
  }),
);

app.use(
  express.json({
    limit: '512kb',
  }),
);

/** 从 Kimi 返回的 message 中取出可展示的文本（兼容 string / 多段 content） */
function extractAssistantContent(message) {
  if (!message || typeof message !== 'object') return '';
  const c = message.content;
  if (typeof c === 'string') return c;
  if (c == null) return '';
  if (Array.isArray(c)) {
    return c
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part.text === 'string') return part.text;
        return '';
      })
      .join('');
  }
  return String(c);
}

/** 按模型组装合法请求体（kimi-k2.5 不可传 temperature，建议关闭 thinking 以免 content 为空） */
function buildChatRequestBody(model, messages) {
  const body = {
    model,
    messages,
    max_completion_tokens: 512,
  };
  if (model === 'kimi-k2.5') {
    body.thinking = { type: 'disabled' };
    return body;
  }
  body.temperature = 0.3;
  return body;
}

/**
 * 将 axios 异常转为 HTTP 状态码 + 业务 code + 用户可读说明
 */
function mapAxiosOrNetworkError(error) {
  const code = error && error.code;
  if (code === 'ECONNABORTED' || code === 'ETIMEDOUT') {
    return {
      status: 504,
      errCode: 'UPSTREAM_TIMEOUT',
      message: 'Kimi 接口超时，请稍后重试。',
    };
  }

  const upstream = error && error.response;
  if (!upstream) {
    return {
      status: 502,
      errCode: 'UPSTREAM_UNREACHABLE',
      message: '无法连接到 Kimi 服务，请检查网络或稍后再试。',
    };
  }

  const st = upstream.status;
  const data = upstream.data;
  const upstreamMsg =
    (data && data.error && data.error.message) ||
    (typeof data === 'string' ? data : null) ||
    error.message ||
    '';

  if (st === 502 || st === 503) {
    return {
      status: st,
      errCode: 'UPSTREAM_UNAVAILABLE',
      message: `Kimi 上游服务暂时不可用（${st}），请稍后重试。`,
    };
  }

  if (st === 401 || st === 403) {
    return {
      status: 502,
      errCode: 'UPSTREAM_AUTH',
      message:
        'Kimi 鉴权失败：请确认服务器已正确配置有效的 KIMI_API_KEY。',
    };
  }

  if (st === 429) {
    return {
      status: 503,
      errCode: 'UPSTREAM_RATE_LIMIT',
      message: 'Kimi 请求过于频繁或被限流，请稍后再试。',
    };
  }

  if (st >= 400 && st < 500) {
    return {
      status: st,
      errCode: 'UPSTREAM_CLIENT_ERROR',
      message: upstreamMsg || '上游拒绝了本次请求（参数或配额等）。',
    };
  }

  if (st >= 500) {
    return {
      status: 502,
      errCode: 'UPSTREAM_SERVER_ERROR',
      message: 'Kimi 服务端错误，请稍后重试。',
    };
  }

  return {
    status: 500,
    errCode: 'INTERNAL',
    message: '服务器内部错误',
  };
}

app.get('/api', (req, res) => {
  res.json({
    name: pkg.name,
    version: pkg.version,
    documentation: '/api/docs',
    openapi: '/api/openapi.json',
  });
});

app.get('/api/docs', (req, res, next) => {
  const docPath = path.join(__dirname, 'docs', 'API.md');
  fs.readFile(docPath, 'utf8', (err, data) => {
    if (err) {
      return next(err);
    }
    res.type('text/markdown; charset=utf-8');
    res.send(data);
  });
});

app.get('/api/openapi.json', (req, res, next) => {
  const p = path.join(__dirname, 'docs', 'openapi.json');
  res.sendFile(p, (err) => {
    if (err) next(err);
  });
});

app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: '测试接口正常工作',
    timestamp: new Date().toISOString(),
    requestId: req.requestId,
  });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { question, story } = req.body || {};

    if (!question || typeof question !== 'string') {
      return sendError(
        res,
        req,
        400,
        'BAD_REQUEST',
        '缺少必需参数 question，或类型不正确',
      );
    }

    const apiKey = process.env.KIMI_API_KEY;
    if (!apiKey) {
      return sendError(
        res,
        req,
        500,
        'MISSING_API_KEY',
        '服务器未配置 KIMI_API_KEY 环境变量',
      );
    }

    const storyObj = story && typeof story === 'object' ? story : {};
    const storyId = storyObj.id != null ? String(storyObj.id) : 'none';
    const logQuestion =
      process.env.REQUEST_LOG_QUESTION === '1' ||
      /^true$/i.test(String(process.env.REQUEST_LOG_QUESTION || ''));

    console.log(
      `[chat] ${req.requestId} questionLen=${question.length} storyId=${storyId}`,
    );
    if (logQuestion) {
      const preview = question.length > 120 ? `${question.slice(0, 120)}…` : question;
      console.log(`[chat] ${req.requestId} questionPreview=${JSON.stringify(preview)}`);
    }

    const systemPrompt =
      '你是一个海龟汤（情境推理谜题）游戏助手，需要根据玩家的问题和故事背景，给出简短、明确的回答。';

    const userContent = JSON.stringify({
      question,
      story: storyObj,
    });

    const model =
      (process.env.KIMI_MODEL && String(process.env.KIMI_MODEL).trim()) ||
      'kimi-k2-turbo-preview';

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ];

    let response;
    try {
      response = await axios.post(
        'https://api.moonshot.cn/v1/chat/completions',
        buildChatRequestBody(model, messages),
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          timeout: 60000,
        },
      );
    } catch (err) {
      const mapped = mapAxiosOrNetworkError(err);
      console.error(
        `[chat] ${req.requestId} Kimi 调用失败 code=${mapped.errCode} status=${mapped.status}`,
        err.response && err.response.data != null
          ? err.response.data
          : err.message,
      );
      return sendError(res, req, mapped.status, mapped.errCode, mapped.message);
    }

    const choices = response?.data?.choices || [];
    const aiMessage = extractAssistantContent(choices[0]?.message).trim();

    if (!aiMessage) {
      console.error(
        `[chat] ${req.requestId} Kimi 返回空内容 model=${model} snippet=${JSON.stringify(
          (choices[0] && JSON.stringify(choices[0]).slice(0, 400)) || '[]',
        )}`,
      );
      return sendError(
        res,
        req,
        502,
        'KIMI_EMPTY_RESPONSE',
        'Kimi API 未返回有效内容。可在 .env 中设置 KIMI_MODEL（如 moonshot-v1-8k、kimi-k2-turbo-preview）后重启后端再试。',
      );
    }

    console.log(
      `[chat] ${req.requestId} ok answerLen=${aiMessage.length} model=${model}`,
    );

    return res.json({
      success: true,
      answer: aiMessage,
      requestId: req.requestId,
    });
  } catch (error) {
    console.error(`[chat] ${req.requestId} 未捕获异常`, error);
    return sendError(
      res,
      req,
      500,
      'INTERNAL',
      '服务器内部错误',
    );
  }
});

app.get('/', (req, res) => {
  res.type('text/plain; charset=utf-8');
  res.send(
    `AI 海龟汤游戏后端已启动\n接口说明: http://localhost:${PORT}/api/docs\nOpenAPI: http://localhost:${PORT}/api/openapi.json\n`,
  );
});

app.use((req, res) => {
  sendError(res, req, 404, 'NOT_FOUND', '请求的接口不存在');
});

/** JSON 解析失败等客户端格式问题 */
function clientErrorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(
      res,
      req,
      400,
      'BAD_JSON',
      '请求体必须是合法的 JSON',
    );
  }
  if (err.type === 'entity.parse.failed') {
    return sendError(
      res,
      req,
      400,
      'BAD_JSON',
      '请求体必须是合法的 JSON',
    );
  }
  next(err);
}

function fallbackErrorHandler(err, req, res, next) {
  console.error(`[error] ${req.requestId || 'no-id'}`, err);
  if (res.headersSent) {
    return;
  }
  sendError(res, req, 500, 'INTERNAL', '服务器内部错误');
}

app.use(clientErrorHandler);
app.use(fallbackErrorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`API 文档: http://localhost:${PORT}/api/docs`);
});
