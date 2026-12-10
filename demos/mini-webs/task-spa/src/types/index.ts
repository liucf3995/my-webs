
export interface Project {
  id: string;
  name: string;
}


export interface Task {
  id: string;
  title: string;
  completed: boolean;
  projectId: string;
  order: number;
  createdAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  body: string;
  createdAt: string;
}

export type TaskSortField = "title" | "createdAt";
export type SortDirection = "asc" | "desc";
export type TaskStatusFilter = "all" | "active" | "completed";


export interface TaskListQuery {
  q?: string;
  page?: number;
  pageSize?: number;
  sortBy?: TaskSortField;
  sortDir?: SortDirection;
  status?: TaskStatusFilter;
}


export interface TaskListResult {
  items: Task[];
  total: number;
}
