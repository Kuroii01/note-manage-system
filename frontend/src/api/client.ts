import axios from "axios";
import type {
  Category,
  Note,
  NoteListItem,
  NotePayload,
  Tag,
} from "../types";

const api = axios.create({ baseURL: "/api" });

// ---------- Notes ----------
export interface NoteQuery {
  search?: string;
  category_id?: number;
  tag_id?: number;
}

export async function fetchNotes(query: NoteQuery = {}): Promise<NoteListItem[]> {
  const params: Record<string, string | number> = {};
  if (query.search) params.search = query.search;
  if (query.category_id != null) params.category_id = query.category_id;
  if (query.tag_id != null) params.tag_id = query.tag_id;
  const { data } = await api.get<NoteListItem[]>("/notes", { params });
  return data;
}

export async function fetchNote(id: number): Promise<Note> {
  const { data } = await api.get<Note>(`/notes/${id}`);
  return data;
}

export async function createNote(payload: NotePayload): Promise<Note> {
  const { data } = await api.post<Note>("/notes", payload);
  return data;
}

export async function updateNote(
  id: number,
  payload: NotePayload
): Promise<Note> {
  const { data } = await api.put<Note>(`/notes/${id}`, payload);
  return data;
}

export async function deleteNote(id: number): Promise<void> {
  await api.delete(`/notes/${id}`);
}

// ---------- Categories ----------
export async function fetchCategories(): Promise<Category[]> {
  const { data } = await api.get<Category[]>("/categories");
  return data;
}

export async function createCategory(name: string): Promise<Category> {
  const { data } = await api.post<Category>("/categories", { name });
  return data;
}

export async function deleteCategory(id: number): Promise<void> {
  await api.delete(`/categories/${id}`);
}

// ---------- Tags ----------
export async function fetchTags(): Promise<Tag[]> {
  const { data } = await api.get<Tag[]>("/tags");
  return data;
}

export default api;
