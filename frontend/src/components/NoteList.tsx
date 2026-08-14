import type { NoteListItem } from "../types";
import SearchBar from "./SearchBar";

interface Props {
  notes: NoteListItem[];
  activeNoteId: number | null;
  search: string;
  onSearchChange: (value: string) => void;
  onSelect: (id: number) => void;
  onNew: () => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NoteList({
  notes,
  activeNoteId,
  search,
  onSearchChange,
  onSelect,
  onNew,
}: Props) {
  return (
    <section className="notelist">
      <div className="notelist-header">
        <SearchBar value={search} onChange={onSearchChange} />
        <button className="primary" onClick={onNew}>
          ＋ 新建笔记
        </button>
      </div>
      <div className="notelist-items">
        {notes.length === 0 ? (
          <div className="empty">没有笔记</div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className={`note-card ${activeNoteId === note.id ? "active" : ""}`}
              onClick={() => onSelect(note.id)}
            >
              <div className="title">{note.title || "(无标题)"}</div>
              <div className="meta">
                <span>{formatDate(note.updated_at)}</span>
                {note.category && (
                  <span className="chip cat">{note.category.name}</span>
                )}
                {note.tags.map((t) => (
                  <span key={t.id} className="chip">
                    {t.name}
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
