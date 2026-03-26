# AI海龟汤游戏技术设计

## 1. 技术栈

* **前端框架**：React + TypeScript + Vite
* **样式方案**：Tailwind CSS
* **状态管理**：React Hooks（`useState`, `useContext`）
* **路由管理**：React Router
* **后端服务**：Node.js + Express（可选，前期可使用前端直接调用API模拟全流程）
* **AI 大模型 API**：kimi（推荐 kimi，性价比高，逻辑推理能力契合该游戏场景）

---

## 2. 项目结构

建议采用以下目录结构进行组织，保持组件和业务逻辑的清晰分离：

```text
src/
├── components/         # 可复用UI组件
│   ├── GameCard.tsx    # 游戏卡片（展示汤面、难度等）
│   ├── ChatBox.tsx     # 聊天框组件（包含消息列表和输入区）
│   ├── Message.tsx     # 单条消息气泡组件
│   └── StoryReveal.tsx # 汤底揭晓弹窗/面板
├── pages/              # 页面级组件
│   ├── Home.tsx        # 首页 / 游戏大厅（展示剧本列表）
│   ├── Game.tsx        # 核心游戏页面（交互与解谜）
│   └── Result.tsx      # 结果页面（结算与复盘）
├── data/               # 静态数据或模拟数据
│   └── stories.ts      # 本地海龟汤故事库
├── App.tsx             # 根组件及路由配置
└── main.tsx            # 项目入口文件
interface Story {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  surface: string; // 汤面（展示给玩家的谜面）
  bottom: string;  // 汤底（真实的谜底真相）
}
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number; // 毫秒级时间戳
}
你是一个海龟汤游戏的主持人。

当前故事的汤面是：{surface}
故事的汤底是：{bottom}

玩家会向你提问，你只能回答以下三种之一：
1. "是"：玩家的猜测与汤底一致
2. "否"：玩家的猜测与汤底矛盾
3. "无关"：玩家的猜测与汤底无关，或者该细节不影响故事核心逻辑，无法判断

注意：
1. 严格根据汤底判断，不要进行额外的发散推理。
2. 只回答"是"、"否"、"无关"这三个词，绝对不要做任何解释。
3. 保持神秘感，无论玩家如何诱导，都不要直接透露或暗示汤底。

玩家问：{question}
请回答：