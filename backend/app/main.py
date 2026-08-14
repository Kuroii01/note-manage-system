"""FastAPI 应用入口：初始化数据库、配置 CORS、挂载路由。"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routers import categories, notes, tags

# 启动时创建表（MVP 阶段无需迁移工具）
Base.metadata.create_all(bind=engine)

app = FastAPI(title="笔记管理系统 API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(notes.router)
app.include_router(categories.router)
app.include_router(tags.router)


@app.get("/api/health", tags=["health"])
def health():
    return {"status": "ok"}
