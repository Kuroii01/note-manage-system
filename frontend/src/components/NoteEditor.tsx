import { useEffect, useState } from "react";
import MDEditor from "@uiw/react-md-editor";
import type { Category, Note, NotePayload } from "../types";

interface Props {
  note: Note | null; // null 表示新建
  categories: Category[];
  onSave: (payload: NotePayload, id: number | null) => void;
  onDelete: (id: number) => void;
  onCancel: () => void;
}

export default function NoteEditor({
  note,
  categories,
  onSave,
  onDelete,
  onCancel,
}: Props) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [tagInput, setTagInput] = useState("");

  // 每当选中的笔记变化时，同步表单状态
  useEffect(() => {
    setTitle(note?.title ?? "");
    setContent(note?.content ?? "");
    setCategoryId(note?.category?.id ?? null);
    setTagInput(note ? note.tags.map((t) => t.name).join(", ") : "");
  }, [note]);

  const handleSave = () => {
    const tag_names = tagInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const payload: NotePayload = {
      title: title.trim() || "(无标题)",
      content,
      category_id: categoryId,
      tag_names,
    };
    onSave(payload, note?.id ?? null);
  };

  return (
    <section className="editor">
      <div className="editor-toolbar">
        <div className="row title-row">
          <input
            type="text"
            placeholder="笔记标题"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="row">
          <span className="field-label">分类</span>
          <select
            value={categoryId ?? ""}
            onChange={(e) =>
              setCategoryId(e.target.value ? Number(e.target.value) : null)
            }
            style={{ width: 160 }}
          >
            <option value="">未分类</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <span className="field-label">标签</span>
          <input
            type="text"
            placeholder="用逗号分隔，如：工作, 想法"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
          />
        </div>
        <div className="row">
          <button className="primary" onClick={handleSave}>
            💾 保存
          </button>
          {note && (
            <button className="danger" onClick={() => onDelete(note.id)}>
              🗑 删除
            </button>
          )}
          <button onClick={onCancel}>取消</button>
          <span className="spacer" />
          <span className="field-label">
            {note ? `编辑中 · #${note.id}` : "新建笔记"}
          </span>
        </div>
      </div>
      <div className="editor-body" data-color-mode="light">
        <MDEditor
          value={content}
          onChange={(v) => setContent(v ?? "")}
          height={"100%"}
          preview="live"
        />
      </div>
    </section>
  );
}
