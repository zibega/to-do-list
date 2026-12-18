import { instance } from './instance';
import { todoistApi } from './todoistApi';

jest.mock('./instance', () => ({
  instance: {
    get: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockGet = instance.get as jest.Mock;
const mockPost = instance.post as jest.Mock;
const mockDelete = instance.delete as jest.Mock;

describe('todoistApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('handles projects CRUD', async () => {
    mockGet.mockResolvedValueOnce({ data: { results: [{ id: 'p-1', name: 'Board' }] } });
    expect(await todoistApi.getProjects()).toEqual([{ id: 'p-1', name: 'Board' }]);
    expect(mockGet).toHaveBeenCalledWith('/projects');

    mockPost.mockResolvedValueOnce({ data: { id: 'p-2', name: 'New' } });
    expect(await todoistApi.createProject('New')).toEqual({ id: 'p-2', name: 'New' });
    expect(mockPost).toHaveBeenCalledWith('/projects', { name: 'New' });

    mockPost.mockResolvedValueOnce({ data: { id: 'p-2', name: 'Renamed' } });
    expect(await todoistApi.updateProject('p-2', 'Renamed')).toEqual({ id: 'p-2', name: 'Renamed' });
    expect(mockPost).toHaveBeenCalledWith('/projects/p-2', { name: 'Renamed' });

    mockDelete.mockResolvedValueOnce({});
    await todoistApi.deleteProject('p-2');
    expect(mockDelete).toHaveBeenCalledWith('/projects/p-2');
  });

  it('handles sections CRUD', async () => {
    mockGet.mockResolvedValueOnce({ data: [{ id: 's-1', name: 'To do', section_order: 1 }] });
    expect(await todoistApi.getSections('p-1')).toEqual([
      { id: 's-1', name: 'To do', section_order: 1 },
    ]);
    expect(mockGet).toHaveBeenCalledWith('/sections', { params: { project_id: 'p-1' } });

    mockPost.mockResolvedValueOnce({ data: { id: 's-2', name: 'Blocked', section_order: 2 } });
    await todoistApi.createSection('p-1', 'Blocked');
    expect(mockPost).toHaveBeenCalledWith('/sections', { project_id: 'p-1', name: 'Blocked' });

    mockPost.mockResolvedValueOnce({ data: { id: 's-2', name: 'Done', section_order: 2 } });
    await todoistApi.updateSection('s-2', 'Done');
    expect(mockPost).toHaveBeenCalledWith('/sections/s-2', { name: 'Done' });

    mockDelete.mockResolvedValueOnce({});
    await todoistApi.deleteSection('s-2');
    expect(mockDelete).toHaveBeenCalledWith('/sections/s-2');
  });

  it('handles tasks CRUD and move', async () => {
    mockGet.mockResolvedValueOnce({ data: { results: [] } });
    expect(await todoistApi.getTasks('p-1')).toEqual([]);
    expect(mockGet).toHaveBeenCalledWith('/tasks', { params: { project_id: 'p-1' } });

    const payload = { content: 'Task', project_id: 'p-1', section_id: 's-1' };
    mockPost.mockResolvedValueOnce({ data: { id: 't-1', ...payload } });
    await todoistApi.createTask(payload);
    expect(mockPost).toHaveBeenCalledWith('/tasks', payload);

    mockPost.mockResolvedValueOnce({ data: { id: 't-1', content: 'Updated' } });
    await todoistApi.updateTask('t-1', { content: 'Updated' });
    expect(mockPost).toHaveBeenCalledWith('/tasks/t-1', { content: 'Updated' });

    mockPost.mockResolvedValueOnce({});
    await todoistApi.moveTask('t-1', 's-2');
    expect(mockPost).toHaveBeenCalledWith('/tasks/t-1/move', { section_id: 's-2' });

    mockDelete.mockResolvedValueOnce({});
    await todoistApi.deleteTask('t-1');
    expect(mockDelete).toHaveBeenCalledWith('/tasks/t-1');
  });
});