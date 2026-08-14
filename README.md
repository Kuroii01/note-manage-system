# 笔记管理系统 (Note Management System)

一个 Web 全栈笔记管理应用：使用 **FastAPI (Python)** 作为后端、**React + Vite + TypeScript** 作为前端，支持 Markdown 编辑与实时预览、笔记 CRUD、分类/标签组织，以及全文搜索。

## 功能

- ✍️ **Markdown 编辑**：内置 Markdown 编辑器，实时预览（基于 `@uiw/react-md-editor`）
- 📝 **笔记 CRUD**：新建、编辑、删除、查看笔记
- 🗂 **分类**：一篇笔记归属一个分类，支持新建/删除分类
- 🏷 **标签**：多对多标签，保存笔记时自动创建不存在的标签
- 🔍 **搜索**：按标题或内容做全文关键字匹配（防抖）
- 侧边栏按分类 / 标签快速过滤

## 技术栈

| 层 | 技术 |
|---|---|
| 后端 | FastAPI · SQLAlchemy 2.x · Pydantic v2 · SQLite |
| 前端 | React 18 · Vite · TypeScript · axios · @uiw/react-md-editor |

## 目录结构

```
note_manage_system/
├── backend/          # FastAPI 后端
│   ├── app/
│   │   ├── main.py       # 应用入口、CORS、路由挂载
│   │   ├── database.py   # 引擎 / 会话 / Base
│   │   ├── models.py     # ORM 模型
│   │   ├── schemas.py    # Pydantic 模型
│   │   ├── crud.py       # 数据库操作
│   │   └── routers/      # notes / categories / tags 路由
│   └── requirements.txt
└── frontend/         # React 前端
    └── src/
        ├── App.tsx
        ├── api/client.ts
        ├── types.ts
        └── components/
```

## 环境要求

- Python 3.11+（已在 3.13 验证）
- Node.js 18+（已在 20 验证）

## 启动

### 1. 后端（端口 8000）

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- 接口文档：http://localhost:8000/docs
- 健康检查：http://localhost:8000/api/health
- 首次启动会在 `backend/notes.db` 自动创建 SQLite 数据库与数据表。

### 2. 前端（端口 5173）

```bash
cd frontend
npm install
npm run dev
```

打开 http://localhost:5173 即可使用。开发服务器已将 `/api` 代理到后端 `http://localhost:8000`，无需额外配置跨域。

## API 概览（前缀 `/api`）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/notes?search=&category_id=&tag_id=` | 笔记列表（支持搜索与过滤） |
| GET | `/notes/{id}` | 笔记详情 |
| POST | `/notes` | 创建笔记 |
| PUT | `/notes/{id}` | 更新笔记 |
| DELETE | `/notes/{id}` | 删除笔记 |
| GET / POST | `/categories` | 分类列表 / 创建 |
| DELETE | `/categories/{id}` | 删除分类 |
| GET / POST | `/tags` | 标签列表 / 创建 |
| DELETE | `/tags/{id}` | 删除标签 |

创建 / 更新笔记时提交的字段：`title`、`content`、`category_id`（可空）、`tag_names`（字符串数组，不存在的标签会自动创建）。

## 后续可扩展

- 用户认证与多用户隔离
- SQLite FTS5 全文检索 / 迁移 PostgreSQL
- 笔记版本历史、附件 / 图片上传
- 导出为 PDF / HTML、Docker 部署
