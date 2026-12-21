import moment from 'moment';
import { TodoistTask } from '../api/todoistApi';
import { BoardTask } from '../components/TaskBoard';
import { DEFAULT_TASK_AVATARS } from '../data/board';
import { FlagStatus } from '../types/IconTypes';

const STATUS_BY_PRIORITY: Record<number, FlagStatus> = {
  4: 'reject',
  3: 'in progress',
};

const DATE_FORMATS = ['YYYY-MM-DD', 'YYYY-MM-DD HH:mm:ss', 'MMM D', 'MMM D, YYYY', moment.ISO_8601];

export const extractList = <T>(data: unknown): T[] => {
  if (Array.isArray(data)) return data as T[];
  if (
    data &&
    typeof data === 'object' &&
    'results' in data &&
    Array.isArray((data as { results: unknown }).results)
  ) {
    return (data as { results: T[] }).results;
  }
  return [];
};

export const toApiDate = (date?: string): string | undefined => {
  if (!date) return undefined;
  const parsed = moment(date, DATE_FORMATS, true);
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : undefined;
};

export const mapTask = (task: TodoistTask, fallbackColumnId: string): BoardTask => {
  const rawDate = task.due?.date ?? task.added_at;
  return {
    id: task.id,
    column: task.section_id ?? fallbackColumnId,
    title: task.content,
    description: task.description,
    date: rawDate ? moment(rawDate).format('MMM D') : '',
    tag: task.labels[0],
    status: STATUS_BY_PRIORITY[task.priority] ?? 'done',
    avatars: DEFAULT_TASK_AVATARS,
  };
};