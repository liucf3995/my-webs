export interface Post {
  id?: string;
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  draft: boolean;
  content: string;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}
