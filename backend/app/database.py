"""数据库引擎、会话与声明基类。"""
from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

# SQLite 文件位于 backend/notes.db
DB_PATH = Path(__file__).resolve().parent.parent / "notes.db"
SQLALCHEMY_DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    # SQLite 在多线程（uvicorn）下需要关闭该检查
    connect_args={"check_same_thread": False},
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """所有 ORM 模型的声明基类。"""


def get_db() -> Generator[Session, None, None]:
    """FastAPI 依赖：提供请求作用域的数据库会话。"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
