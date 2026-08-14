# 笔记管理系统 — 实现计划

## Context（背景）

当前 `d:\trae_code\note_manage_system` 为空目录，需从零构建一个 **Web 全栈笔记管理系统**。

根据需求确认：
- **应用类型**：Web 全栈应用（浏览器访问，前后端分离）
- **技术栈**：Python 后端 + 前端
- **核心功能**：笔记 CRUD、Markdown 编辑（含实时预览）、分类/标签、搜索

目标：交付一个可本地运行、结构清晰、易扩展的第一版（MVP），用户可在浏览器中新建/编辑/删除笔记，用 Markdown 书写并实时预览，按分类/标签组织，并进行全文搜索。

环境已确认：Python 3.13.2、Node 20.14.0、npm 10.7.0 均可用。

## 技术选型

| 层 | 选型 | 理由 |
|---|---|---|
| 后端框架 | **FastAPI** | 现代、异步、自带 OpenAPI 文档，Python 生态首选 |
| ORM | **SQLAlchemy 2.x** | 成熟稳定，声明式模型 |
| 数据库 | **SQLite** | 零配置，单文件，MVP 阶段足够；后续可平滑迁移到 PostgreSQL |
| 数据校验 | **Pydantic v2** | FastAPI 原生集成 |
| 前端框架 | **React 18 + Vite + TypeScript** | 快速开发、生态成熟、类型安全 |
| Markdown 编辑/预览 | **@uiw/react-md-editor** | 一体化编辑器 + 实时预览，开箱即用 |
| HTTP 客户端 | **axios** | 简洁的前后端通信 |
| 样式 | 轻量 CSS（或 CSS Modules） | MVP 阶段不引入重型 UI 库，保持简洁 |

## 目录结构

```
note_manage_system/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py            # FastAPI 应用入口、CORS、路由挂载
│   │   ├── database.py        # 引擎、Session、Base
│   │   ├── models.py          # Note、Category、Tag 及关联表
│   │   ├── schemas.py         # Pydantic 请求/响应模型
│   │   ├── crud.py            # 数据库操作封装
│   │   └── routers/
│   │       ├── notes.py       # 笔记 CRUD + 搜索
│   │       ├── categories.py  # 分类管理
│   │       └── tags.py        # 标签管理
│   ├── requirements.txt
│   └── notes.db               # SQLite 文件（运行时生成，加入 .gitignore）
├── frontend/
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx            # 布局：侧边栏 + 编辑区
│   │   ├── api/client.ts      # axios 实例与接口封装
│   │   ├── types.ts           # TS 类型定义
│   │   └── components/
│   │       ├── NoteList.tsx       # 笔记列表 + 搜索框
│   │       ├── NoteEditor.tsx     # Markdown 编辑器 + 元数据（标题/分类/标签）
│   │       ├── Sidebar.tsx        # 分类/标签导航
│   │       └── SearchBar.tsx      # 搜索输入
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts        # 含 /api 代理到后端
│   └── tsconfig.json
├── .gitignore
└── README.md                 # 启动说明
```

## 数据模型

- **Note**：`id`, `title`, `content`(Markdown 原文), `category_id`(FK, 可空), `created_at`, `updated_at`
- **Category**：`id`, `name`(唯一)
- **Tag**：`id`, `name`(唯一)
- **note_tags**：Note 与 Tag 的多对多关联表

关系：
- Note ↔ Category：多对一（一篇笔记属于一个分类，分类可空）
- Note ↔ Tag：多对多

## API 设计（前缀 `/api`）

**笔记**
- `GET /api/notes` — 列表，支持查询参数 `?search=&category_id=&tag_id=`
- `GET /api/notes/{id}` — 详情
- `POST /api/notes` — 创建（body: title, content, category_id, tag_names[]）
- `PUT /api/notes/{id}` — 更新
- `DELETE /api/notes/{id}` — 删除

**搜索**：通过 `GET /api/notes?search=关键词` 实现，对 `title` 和 `content` 做 `LIKE` 匹配（MVP 够用；后续可升级 SQLite FTS5）。

**分类**
- `GET /api/categories`、`POST /api/categories`、`DELETE /api/categories/{id}`

**标签**
- `GET /api/tags`、`POST /api/tags`、`DELETE /api/tags/{id}`
- 创建/更新笔记时若传入不存在的标签名，自动创建（get-or-create）

## 前端交互

- 三栏布局：左侧 `Sidebar`（分类/标签过滤）→ 中间 `NoteList`（含 `SearchBar`）→ 右侧 `NoteEditor`。
- 选中笔记 → 右侧加载 Markdown 编辑器，实时预览；编辑标题、选择分类、输入标签。
- 顶部/列表处「新建笔记」按钮；编辑器内「保存」「删除」。
- 搜索框输入关键词（防抖）→ 调用 `GET /api/notes?search=`。
- 点击侧边栏分类/标签 → 过滤列表。

## 实现步骤

1. **后端骨架**：创建 `backend/` 目录、`requirements.txt`、`database.py`、`models.py`。
2. **后端 Schema 与 CRUD**：`schemas.py`、`crud.py`（含标签 get-or-create、搜索过滤逻辑）。
3. **后端路由**：`routers/notes.py`、`categories.py`、`tags.py`，在 `main.py` 挂载并配置 CORS。
4. **前端骨架**：`npm create vite` 初始化 React+TS，安装依赖（axios、@uiw/react-md-editor）。
5. **前端 API 层与类型**：`api/client.ts`、`types.ts`，配置 `vite.config.ts` 代理 `/api`。
6. **前端组件**：`Sidebar`、`NoteList`、`SearchBar`、`NoteEditor`，在 `App.tsx` 组装。
7. **收尾**：`.gitignore`、`README.md`（含一键启动说明）。

## 依赖清单

**后端 `requirements.txt`**：`fastapi`、`uvicorn[standard]`、`sqlalchemy`、`pydantic`

**前端**：`react`、`react-dom`、`axios`、`@uiw/react-md-editor`；devDeps：`vite`、`typescript`、`@vitejs/plugin-react`、`@types/react`、`@types/react-dom`

## 验证方式（端到端）

1. **启动后端**：`cd backend && pip install -r requirements.txt && uvicorn app.main:app --reload --port 8000`
   - 访问 `http://localhost:8000/docs` 确认 OpenAPI 文档加载，接口可用。
2. **启动前端**：`cd frontend && npm install && npm run dev`（默认 `http://localhost:5173`）。
3. **功能验证**（可用浏览器 MCP 自动化）：
   - 新建笔记 → 输入标题与 Markdown 内容 → 预览正确渲染 → 保存后出现在列表。
   - 编辑已有笔记并保存 → 刷新后内容持久化。
   - 为笔记设置分类与标签 → 点击侧边栏分类/标签能正确过滤。
   - 搜索框输入关键词 → 列表按标题/内容匹配过滤。
   - 删除笔记 → 从列表移除。
4. **数据持久化**：确认 `backend/notes.db` 生成，重启后端后数据仍在。

## 后续可扩展（非本次范围）

- 用户认证与多用户隔离
- SQLite FTS5 全文检索 / 迁移 PostgreSQL
- 笔记版本历史、附件/图片上传
- 导出为 PDF/HTML、Docker 部署
