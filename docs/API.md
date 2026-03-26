# AI 海龟汤 · 后端 HTTP 接口说明

面向：**前端页面 / 联调 / 测试工具**。  
基础地址（本地开发）：`http://localhost:3000`（若修改了 `PORT` 环境变量则以实际为准）。

---

## 通用约定

### 响应格式

- 成功时：`Content-Type: application/json`，且 `success: true`。
- 失败时：HTTP 状态码 ≥ 400，JSON 中 `success: false`，并包含：
  - `error`：给人看的说明文案（可直接展示给玩家或开发者）。
  - `code`：机器可读的错误类型（便于统计、告警、前端分支处理）。
  - `requestId`：本次请求 ID（与终端日志同一串，方便对照排查）。

### 请求头

- 需要 JSON 正文的接口：`Content-Type: application/json`。
- 任意响应可能带：`X-Request-Id`，与 body 里的 `requestId` 一致。

---

## 接口列表

### 1. 根路径

| 项目 | 说明 |
|------|------|
| **方法与路径** | `GET /` |
| **说明** | 健康提示；浏览器打开可确认服务已启动。 |
| **响应** | 纯文本 |

---

### 2. 接口索引（机器可读）

| 项目 | 说明 |
|------|------|
| **方法与路径** | `GET /api` |
| **说明** | 返回文档与 OpenAPI 的链接。 |
| **响应示例** | `{ "name": "...", "version": "...", "documentation": "/api/docs", "openapi": "/api/openapi.json" }` |

---

### 3. 人类可读接口文档

| 项目 | 说明 |
|------|------|
| **方法与路径** | `GET /api/docs` |
| **说明** | 返回本 Markdown 文件内容（`text/markdown`）。 |

---

### 4. OpenAPI 描述文件

| 项目 | 说明 |
|------|------|
| **方法与路径** | `GET /api/openapi.json` |
| **说明** | OpenAPI 3.0 JSON，可导入 Postman、Apifox 等工具生成请求。 |

---

### 5. 连通性测试

| 项目 | 说明 |
|------|------|
| **方法与路径** | `GET /api/test` |
| **说明** | 不调用 AI，仅确认 Node 服务正常。 |
| **成功响应** | `200`，`{ "success": true, "message": "...", "timestamp": "..." }` |

---

### 6. 海龟汤 · AI 问答

| 项目 | 说明 |
|------|------|
| **方法与路径** | `POST /api/chat` |
| **说明** | 将玩家问题与当前剧本上下文发给 Kimi，返回模型回答（前端再解析为 是/否/无关）。 |
| **请求体** | JSON 对象，字段见下表。 |
| **鉴权** | 服务端读取环境变量 `KIMI_API_KEY`，请求方**无需**在 HTTP 头里带密钥。 |

#### 请求体字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `question` | string | 是 | 玩家输入的问题。 |
| `story` | object | 否 | 当前剧本信息；建议与前端 `TStory` 一致（含 `id`、`title`、`surface` 等）。不传则按空对象处理。 |

#### 成功响应 `200`

```json
{
  "success": true,
  "answer": "是"
}
```

`answer` 为模型返回的文本（可能带标点，由前端做规范化）。

#### 常见错误

| HTTP | `code`（示例） | 含义（简述） |
|------|----------------|--------------|
| 400 | `BAD_REQUEST` | 参数不合法（如缺少 `question`）。 |
| 400 | `BAD_JSON` | 请求体不是合法 JSON。 |
| 500 | `MISSING_API_KEY` | 未配置 `KIMI_API_KEY`。 |
| 502 | `KIMI_EMPTY_RESPONSE` | 上游返回了 200 但正文为空。 |
| 502 | `UPSTREAM_BAD_RESPONSE` | 上游状态异常且无法解析为友好文案。 |
| 502/503/504 | `UPSTREAM_*` | Kimi 超时、网络或上游服务问题（见 `error` 文案）。 |

---

## 环境变量（运维 / 本地开发）

| 变量 | 说明 |
|------|------|
| `PORT` | 监听端口，默认 `3000`。 |
| `KIMI_API_KEY` | Kimi（Moonshot）API 密钥，**必填**才能调用 `/api/chat`。 |
| `KIMI_MODEL` | 模型名，可选；不填则使用服务端默认值。 |
| `REQUEST_LOG_QUESTION` | 设为 `1` 或 `true` 时，在日志中额外打印问题摘要（**默认关闭**，避免日志里堆玩家原话）。 |

---

## 版本

文档与当前仓库中的 `server.js` 同步维护；若接口有变更，请同时更新 `docs/openapi.json`。
