"""Pydantic 请求/响应模型。"""
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# ---------- Category ----------
class CategoryBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)


class CategoryCreate(CategoryBase):
    pass


class CategoryOut(CategoryBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


# ---------- Tag ----------
class TagBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)


class TagCreate(TagBase):
    pass


class TagOut(TagBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


# ---------- Note ----------
class NoteBase(BaseModel):
    title: str = Field(default="", max_length=255)
    content: str = Field(default="")
    category_id: int | None = None
    tag_names: list[str] = Field(default_factory=list)


class NoteCreate(NoteBase):
    pass


class NoteUpdate(NoteBase):
    pass


class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    content: str
    category: CategoryOut | None = None
    tags: list[TagOut] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class NoteListItem(BaseModel):
    """列表视图：不含完整 content，减少传输量。"""
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    category: CategoryOut | None = None
    tags: list[TagOut] = Field(default_factory=list)
    updated_at: datetime
