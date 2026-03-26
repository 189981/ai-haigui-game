# AI海龟汤游戏开发指令

## 项目概述
使用 React + TypeScript + Tailwind CSS 开发的 AI 海龟汤游戏网站。

## 开发规范
- 使用 TypeScript，确保类型安全
- 使用函数式组件 + Hooks
- 使用 Tailwind CSS 编写样式
- 组件要可复用，代码要有注释

## 代码风格
- 组件名使用 PascalCase（大驼峰命名法）
- 函数名使用 camelCase（小驼峰命名法）
- 常量使用 UPPER_SNAKE_CASE（全大写蛇形命名法）
- 类型定义以 T 开头（如 TStory）

## 设计要求
- 整体风格：神秘悬疑，深蓝色调（bg-slate-900）
- 强调色：金色（text-amber-400）
- 圆角：rounded-lg
- 阴影：shadow-lg

## 注意事项
- 保持代码简洁，避免过度设计
- 优先实现核心功能
- 确保移动端适配
- AI API Key 不要硬编码，使用环境变量（出于安全考虑不要在程序代码中暴露自己的 API Key）

## 测试要求
- 每个功能完成后手动测试
- 确保各种屏幕尺寸正常显示
- 测试 AI 回答是否准确