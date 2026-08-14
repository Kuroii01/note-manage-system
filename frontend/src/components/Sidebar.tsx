import { useState } from "react";
import type { Category, Tag } from "../types";

interface Props {
  categories: Category[];
  tags: Tag[];
  activeCategoryId: number | null;
  activeTagId: number | null;
  onSelectCategory: (id: number | null) => void;
  onSelectTag: (id: number | null) => void;
  onCreateCategory: (name: string) => void;
  onDeleteCategory: (id: number) => void;
}

export default function Sidebar({
  categories,
  tags,
  activeCategoryId,
  activeTagId,
  onSelectCategory,
  onSelectTag,
  onCreateCategory,
  onDeleteCategory,
}: Props) {
  const [newCat, setNewCat] = useState("");

  const allActive = activeCategoryId === null && activeTagId === null;

  const submitCategory = () => {
    const name = newCat.trim();
    if (!name) return;
    onCreateCategory(name);
    setNewCat("");
  };

  return (
    <aside className="sidebar">
      <h1>📒 笔记管理</h1>

      <div
        className={`nav-item ${allActive ? "active" : ""}`}
        onClick={() => {
          onSelectCategory(null);
          onSelectTag(null);
        }}
      >
        <span>全部笔记</span>
      </div>

      <h3>分类</h3>
      {categories.length === 0 && (
        <div className="field-label">暂无分类</div>
      )}
      {categories.map((c) => (
        <div
          key={c.id}
          className={`nav-item ${activeCategoryId === c.id ? "active" : ""}`}
          onClick={() => {
            onSelectCategory(c.id);
            onSelectTag(null);
          }}
        >
          <span># {c.name}</span>
          <button
            className="del"
            title="删除分类"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteCategory(c.id);
            }}
          >
            ✕
          </button>
        </div>
      ))}
      <div className="add-row">
        <input
          type="text"
          placeholder="新建分类"
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submitCategory()}
        />
        <button className="primary" onClick={submitCategory}>
          +
        </button>
      </div>

      <h3>标签</h3>
      {tags.length === 0 && <div className="field-label">暂无标签</div>}
      {tags.map((t) => (
        <div
          key={t.id}
          className={`nav-item ${activeTagId === t.id ? "active" : ""}`}
          onClick={() => {
            onSelectTag(t.id);
            onSelectCategory(null);
          }}
        >
          <span>🏷 {t.name}</span>
        </div>
      ))}
    </aside>
  );
}
