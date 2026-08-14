// 与后端 schema 对应的 TypeScript 类型

export interface Category {
  id: number;
  name: string;
}

export interface Tag {
  id: number;
  name: string;
}

// 列表项：不含完整 content
export interface NoteListItem {
  id: number;
  title: string;
  category: Category | null;
  tags: Tag[];
  updated_at: string;
}

// 详情：含完整字段
export interface Note {
  id: number;
  title: string;
  content: string;
  category: Category | null;
  tags: Tag[];
  created_at: string;
  updated_at: string;
}

// 创建/更新时提交的负载
export interface NotePayload {
  title: string;
  content: string;
  category_id: number | null;
  tag_names: string[];
}
