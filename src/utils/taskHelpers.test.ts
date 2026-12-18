import { TodoistTask } from '../api/todoistApi';
import { extractList, mapTask, toApiDate } from './taskHelpers';

describe('taskHelpers', () => {
  describe('extractList', () => {
    it('returns array directly if response data is an array', () => {
      const items = [{ id: '1' }, { id: '2' }];
      expect(extractList(items)).toEqual(items);
    });

    it('extracts results array from paginated response', () => {
      const items = [{ id: '1' }];
      expect(extractList({ results: items, next_cursor: null })).toEqual(items);
    });

    it('returns empty array for unexpected values', () => {
      expect(extractList(undefined)).toEqual([]);
      expect(extractList(null)).toEqual([]);
      expect(extractList({})).toEqual([]);
    });
  });

  describe('toApiDate', () => {
    it('formats valid UI and ISO dates to YYYY-MM-DD', () => {
      const currentYear = new Date().getFullYear();
      expect(toApiDate('Dec 10')).toBe(`${currentYear}-12-10`);
      expect(toApiDate('Dec 10, 2026')).toBe('2026-12-10');
      expect(toApiDate('2026-12-15')).toBe('2026-12-15');
    });

    it('returns undefined for empty or invalid date', () => {
      expect(toApiDate()).toBeUndefined();
      expect(toApiDate('')).toBeUndefined();
      expect(toApiDate('not-a-date')).toBeUndefined();
    });
  });

  describe('mapTask', () => {
    it('maps TodoistTask fields, priority status and fallback column', () => {
      const apiTask: TodoistTask = {
        id: 'task-1',
        section_id: null,
        content: 'Fix login',
        description: 'Add auth provider',
        labels: ['Auth'],
        priority: 4,
        due: { date: '2026-12-10' },
        added_at: '2026-12-01T10:00:00Z',
      };

      const result = mapTask(apiTask, 'col-default');

      expect(result).toMatchObject({
        id: 'task-1',
        column: 'col-default',
        title: 'Fix login',
        description: 'Add auth provider',
        date: 'Dec 10',
        tag: 'Auth',
        status: 'reject',
      });
    });
  });
});