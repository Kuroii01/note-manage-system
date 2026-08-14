import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import NoteList from "./components/NoteList";
import NoteEditor from "./components/NoteEditor";
import * as apiClient from "./api/client";
import type { Category, Note, NoteListItem, NotePayload, Tag } from "./types";

type EditorState =
  | { mode: "closed" }
  | { mode: "new" }
  | { mode: "edit"; note: Note };

export default function App() {
  const [notes, setNotes] = useState<NoteListItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  const [search, setSearch] = useState("");
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);
  const [activeTagId, setActiveTagId] = useState<number | null>(null);

  const [editor, setEditor] = useState<EditorState>({ mode: "closed" });
  const [activeNoteId, setActiveNoteId] = useState<number | null>(null);

  // ---------- 数据加载 ----------
  const loadNotes = useCallback(async () => {
    const data = await apiClient.fetchNotes({
      search: search || undefined,
      category_id: activeCategoryId ?? undefined,
      tag_id: activeTagId ?? undefined,
    });
    setNotes(data);
  }, [search, activeCategoryId, activeTagId]);

  const loadSidebar = useCallback(async () => {
    const [cats, tgs] = await Promise.all([
      apiClient.fetchCategories(),
      apiClient.fetchTags(),
    ]);
    setCategories(cats);
    setTags(tgs);
  }, []);

  // 搜索防抖
  const debounceRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      void loadNotes();
    }, 250);
    return () => window.clearTimeout(debounceRef.current);
  }, [loadNotes]);

  useEffect(() => {
    void loadSidebar();
  }, [loadSidebar]);

  // ---------- 笔记操作 ----------
  const openNote = async (id: number) => {
    const note = await apiClient.fetchNote(id);
    setActiveNoteId(id);
    setEditor({ mode: "edit", note });
  };

  const openNew = () => {
    setActiveNoteId(null);
    setEditor({ mode: "new" });
  };

  const handleSave = async (payload: NotePayload, id: number | null) => {
    const saved = id
      ? await apiClient.updateNote(id, payload)
      : await apiClient.createNote(payload);
    await Promise.all([loadNotes(), loadSidebar()]);
    setActiveNoteId(saved.id);
    setEditor({ mode: "edit", note: saved });
  };

  const handleDelete = async (id: number) => {
    await apiClient.deleteNote(id);
    setEditor({ mode: "closed" });
    setActiveNoteId(null);
    await Promise.all([loadNotes(), loadSidebar()]);
  };

  // ---------- 分类操作 ----------
  const handleCreateCategory = async (name: string) => {
    await apiClient.createCategory(name);
    await loadSidebar();
  };

  const handleDeleteCategory = async (id: number) => {
    await apiClient.deleteCategory(id);
    if (activeCategoryId === id) setActiveCategoryId(null);
    await Promise.all([loadSidebar(), loadNotes()]);
  };

  return (
    <div className="app">
      <Sidebar
        categories={categories}
        tags={tags}
        activeCategoryId={activeCategoryId}
        activeTagId={activeTagId}
        onSelectCategory={setActiveCategoryId}
        onSelectTag={setActiveTagId}
        onCreateCategory={handleCreateCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      <NoteList
        notes={notes}
        activeNoteId={activeNoteId}
        search={search}
        onSearchChange={setSearch}
        onSelect={openNote}
        onNew={openNew}
      />

      {editor.mode === "closed" ? (
        <section className="editor">
          <div className="editor-empty">
            从左侧选择一篇笔记，或点击「新建笔记」开始书写 ✍️
          </div>
        </section>
      ) : (
        <NoteEditor
          note={editor.mode === "edit" ? editor.note : null}
          categories={categories}
          onSave={handleSave}
          onDelete={handleDelete}
          onCancel={() => {
            setEditor({ mode: "closed" });
            setActiveNoteId(null);
          }}
        />
      )}
    </div>
  );
}
