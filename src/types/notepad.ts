export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  checklist: ChecklistItem[];
  folderId: string | null;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Folder {
  id: string;
  name: string;
  createdAt: number;
}

export type LayoutMode = 'grid' | 'list';
export type SortOrder = 'updated' | 'created' | 'title';
export type ThemeMode = 'dark' | 'light';

export interface AppSettings {
  themeMode: ThemeMode;
  layoutMode: LayoutMode;
  sortOrder: SortOrder;
  hapticsEnabled: boolean;
}
