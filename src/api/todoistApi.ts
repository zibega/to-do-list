import { instance } from './instance';
import { extractList } from '../utils/taskHelpers';

export interface TodoistProject {
  id: string;
  name: string;
}

export interface TodoistSection {
  id: string;
  name: string;
  section_order: number;
}

export interface TodoistTask {
  id: string;
  section_id: string | null;
  content: string;
  description: string;
  labels: string[];
  priority: number;
  due: { date: string } | null;
  added_at: string;
}

export interface TaskPayload {
  content: string;
  description?: string;
  project_id?: string;
  section_id?: string;
  labels?: string[];
  priority?: number;
  due_date?: string;
}

export const todoistApi = {
  getProjects: () => instance.get('/projects').then((res) => extractList<TodoistProject>(res.data)),

  createProject: (name: string) =>
    instance.post<TodoistProject>('/projects', { name }).then((res) => res.data),

  updateProject: (id: string, name: string) =>
    instance.post<TodoistProject>(`/projects/${id}`, { name }).then((res) => res.data),

  deleteProject: (id: string) => instance.delete(`/projects/${id}`),

  getSections: (projectId: string) =>
    instance
      .get('/sections', { params: { project_id: projectId } })
      .then((res) => extractList<TodoistSection>(res.data)),

  createSection: (projectId: string, name: string) =>
    instance
      .post<TodoistSection>('/sections', { project_id: projectId, name })
      .then((res) => res.data),

  updateSection: (id: string, name: string) =>
    instance.post<TodoistSection>(`/sections/${id}`, { name }).then((res) => res.data),

  deleteSection: (id: string) => instance.delete(`/sections/${id}`),

  getTasks: (projectId: string) =>
    instance
      .get('/tasks', { params: { project_id: projectId } })
      .then((res) => extractList<TodoistTask>(res.data)),

  createTask: (payload: TaskPayload) =>
    instance.post<TodoistTask>('/tasks', payload).then((res) => res.data),

  updateTask: (id: string, payload: Partial<TaskPayload>) =>
    instance.post<TodoistTask>(`/tasks/${id}`, payload).then((res) => res.data),

  moveTask: (id: string, sectionId: string) =>
    instance.post(`/tasks/${id}/move`, { section_id: sectionId }),

  deleteTask: (id: string) => instance.delete(`/tasks/${id}`),
};
