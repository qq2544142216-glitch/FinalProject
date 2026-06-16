```
  __         __     __   __     ______     __  __     ______        __   __     ______     ______
 /\ \       /\ \   /\ "-.\ \   /\  ___\   /\ \/ /    /\  ___\      /\ "-.\ \   /\  ___\   /\__  _\
 \ \ \____  \ \ \  \ \ \-.  \  \ \ \__ \  \ \  _"-.  \ \  __\      \ \ \-.  \  \ \  __\   \/_/\ \/
  \ \_____\  \ \_\  \ \_\\"\_\  \ \_____\  \ \_\ \_\  \ \_____\     \ \_\\"\_\  \ \_____\    \ \_\
   \/_____/   \/_/   \/_/ \/_/   \/_____/   \/_/\/_/   \/_____/      \/_/ \/_/   \/_____/     \/_/

在未被交付前所有权利归Lingke Network (china)所有 | dream_pep拥有其艺术改变权力
未经允许的情况下删除此版权头可能会受到民事指控
请勿在未经Lingke Network (china)允许的范围内修改代码并分发
```

# TaloCard

一个由 AI 驱动的塔罗牌占卜 Web 应用，基于 React + TypeScript + Vite 构建。

## 功能特性

- **塔罗牌抽牌** — 支持抽取 1、3、5、7 张牌，带有仪式感动画效果
- **情绪加权占卜** — VIP 功能，分析您的情绪状态以推荐更贴合心境的牌卡
- **牌义解读** — 每张牌都有详细的含义和解读
- **日记** — 记录您的占卜和反思
- **社区** — 与其他用户分享您的占卜体验
- **订阅系统** — 升级为 VIP 解锁无限抽牌和高级功能

## 技术栈

- **前端**: React 18, TypeScript, Vite, Tailwind CSS
- **状态管理**: Zustand
- **HTTP 客户端**: 自定义 API 服务，带错误处理
- **动画**: Framer Motion
- **UI 组件**: Lucide React, Sonner（吐司通知）
- **数据获取**: TanStack Query (React Query)

## 快速开始

### 方式一：一键启动（推荐）

运行启动脚本，自动安装依赖并启动所有服务：

```bash
start.bat
```

该脚本会自动执行：

1. 安装 npm 依赖（`npm i`）
2. 在端口 8085 启动 Java 后端 API 服务（日志保存到 `backend.log`）
3. 在端口 5173 启动 Vite 开发服务器

### 方式二：手动启动

如需分别启动各服务：

```bash
# 安装依赖
npm install

# 终端 1：启动后端（需要 Java）
java -jar Tarot_Backend-1.0.0.jar --server.port=8085

# 终端 2：启动前端
npm run dev
```

然后在浏览器中打开 http://localhost:5173。

## 项目结构

```
TaloCard/
├── src/
│   ├── assets/          # 静态资源（样式、图片）
│   ├── components/      # 可复用 React 组件
│   ├── hooks/           # 自定义 React Hooks (useAuth、useRitualAnimation 等)
│   ├── lib/             # 工具函数（toast 等）
│   ├── pages/           # 页面组件（tarot、diary、community 等）
│   ├── services/       # API 服务（tarot、auth、api）
│   ├── App.tsx         # 根组件与路由配置
│   └── main.tsx        # 入口文件
├── public/             # 公共静态文件
├── index.html          # HTML 入口
├── package.json        # 依赖配置
├── vite.config.ts      # Vite 配置
└── Tarot_Backend-1.0.0.jar  # 后端 API 服务
```

## API 端点

后端运行在 http://localhost:8085，提供以下接口：

- `POST /tarot/draw` — 随机抽取塔罗牌
- `POST /tarot/weighted-draw` — 情绪加权抽牌（VIP）
- `GET /tarot/cards` — 获取所有塔罗牌
- `POST /auth/login` — 用户登录
- `POST /auth/register` — 用户注册
- `GET /user/status` — 获取用户状态和配额
- `POST /payment/create-order` — 创建支付订单
- `GET /diary` — 获取日记列表
- `POST /diary` — 创建日记
- `GET /community/posts` — 获取社区帖子
- `POST /community/posts` — 发布帖子

## 环境配置

在 `.env` 文件中配置 API 基础路径：
```
VITE_API_BASE_URL=http://localhost:8085
```
