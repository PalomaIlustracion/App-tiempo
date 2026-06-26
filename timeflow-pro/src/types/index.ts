export type ProjectStatus = "activo" | "pausado" | "finalizado";
export type AppThemeMode = "light" | "dark" | "system";

export interface Profile {
  id: string;
  email: string;
  nombre: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  nombre: string;
  descripcion: string | null;
  color: string;
  icono: string;
  cliente: string | null;
  presupuesto: number | null;
  estado: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface ProjectInput {
  nombre: string;
  descripcion?: string;
  color: string;
  icono: string;
  cliente?: string;
  presupuesto?: number | null;
  estado: ProjectStatus;
}

export interface Tag {
  id: string;
  user_id: string;
  nombre: string;
  color: string;
  created_at: string;
}

export interface TimeSession {
  id: string;
  user_id: string;
  project_id: string;
  start_time: string;
  end_time: string | null;
  duration_minutes: number | null;
  notes: string | null;
  is_running: boolean;
  created_at: string;
  updated_at: string;
  project?: Project;
  tags?: Tag[];
}

export interface TimeSessionInput {
  project_id: string;
  start_time: string;
  end_time?: string | null;
  notes?: string;
  tag_ids?: string[];
}

export interface Goals {
  id: string;
  user_id: string;
  weekly_goal_minutes: number;
  monthly_goal_minutes: number;
  created_at: string;
  updated_at: string;
}

export interface Settings {
  id: string;
  user_id: string;
  theme: AppThemeMode;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  minutesToday: number;
  minutesThisWeek: number;
  minutesThisMonth: number;
  minutesTotal: number;
  mostActiveProject: { project: Project; minutes: number } | null;
  averageDailyMinutes: number;
  weeklyGoalMinutes: number;
  weeklyGoalProgress: number;
}

export interface SessionFilters {
  projectId?: string;
  tagId?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: "completed" | "running" | "all";
  search?: string;
}

export type SortDirection = "asc" | "desc";
