"""数据库操作封装。"""
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from . import models, schemas


# ---------- Tag helpers ----------
def get_or_create_tags(db: Session, names: list[str]) -> list[models.Tag]:
    """根据标签名列表返回 Tag 对象，不存在则自动创建。去重并忽略空白。"""
    result: list[models.Tag] = []
    seen: set[str] = set()
    for raw in names:
        name = raw.strip()
        if not name or name in seen:
            continue
        seen.add(name)
        tag = db.scalar(select(models.Tag).where(models.Tag.name == name))
        if tag is None:
            tag = models.Tag(name=name)
            db.add(tag)
            db.flush()  # 分配 id，供关联使用
        result.append(tag)
    return result


def list_tags(db: Session) -> list[models.Tag]:
    return list(db.scalars(select(models.Tag).order_by(models.Tag.name)))


def create_tag(db: Session, data: schemas.TagCreate) -> models.Tag:
    tag = db.scalar(select(models.Tag).where(models.Tag.name == data.name))
    if tag is None:
        tag = models.Tag(name=data.name)
        db.add(tag)
        db.commit()
        db.refresh(tag)
    return tag


def delete_tag(db: Session, tag_id: int) -> bool:
    tag = db.get(models.Tag, tag_id)
    if tag is None:
        return False
    db.delete(tag)
    db.commit()
    return True


# ---------- Category helpers ----------
def list_categories(db: Session) -> list[models.Category]:
    return list(db.scalars(select(models.Category).order_by(models.Category.name)))


def create_category(db: Session, data: schemas.CategoryCreate) -> models.Category:
    category = db.scalar(
        select(models.Category).where(models.Category.name == data.name)
    )
    if category is None:
        category = models.Category(name=data.name)
        db.add(category)
        db.commit()
        db.refresh(category)
    return category


def delete_category(db: Session, category_id: int) -> bool:
    category = db.get(models.Category, category_id)
    if category is None:
        return False
    db.delete(category)
    db.commit()
    return True


# ---------- Note helpers ----------
def list_notes(
    db: Session,
    search: str | None = None,
    category_id: int | None = None,
    tag_id: int | None = None,
) -> list[models.Note]:
    stmt = select(models.Note)
    if search:
        pattern = f"%{search}%"
        stmt = stmt.where(
            or_(models.Note.title.ilike(pattern), models.Note.content.ilike(pattern))
        )
    if category_id is not None:
        stmt = stmt.where(models.Note.category_id == category_id)
    if tag_id is not None:
        stmt = stmt.where(models.Note.tags.any(models.Tag.id == tag_id))
    stmt = stmt.order_by(models.Note.updated_at.desc())
    return list(db.scalars(stmt).unique())


def get_note(db: Session, note_id: int) -> models.Note | None:
    return db.get(models.Note, note_id)


def create_note(db: Session, data: schemas.NoteCreate) -> models.Note:
    note = models.Note(
        title=data.title,
        content=data.content,
        category_id=data.category_id,
    )
    note.tags = get_or_create_tags(db, data.tag_names)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


def update_note(
    db: Session, note_id: int, data: schemas.NoteUpdate
) -> models.Note | None:
    note = db.get(models.Note, note_id)
    if note is None:
        return None
    note.title = data.title
    note.content = data.content
    note.category_id = data.category_id
    note.tags = get_or_create_tags(db, data.tag_names)
    db.commit()
    db.refresh(note)
    return note


def delete_note(db: Session, note_id: int) -> bool:
    note = db.get(models.Note, note_id)
    if note is None:
        return False
    db.delete(note)
    db.commit()
    return True
