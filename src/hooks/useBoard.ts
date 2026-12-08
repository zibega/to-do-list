import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { BoardTask, ColumnId } from '../components/TaskBoard';
import { StatusFilterValue } from '../components/TaskFilters';
import { useTasks } from '../context';

export const useBoard = () => {
  const { columns, tasks, isLoading, error, addColumn, addTask, updateTask, deleteTask } =
    useTasks();
  const [searchParams, setSearchParams] = useSearchParams();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [defaultColumn, setDefaultColumn] = useState<ColumnId>('');
  const [taskToDelete, setTaskToDelete] = useState<BoardTask | null>(null);
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);

  const search = searchParams.get('search') ?? '';
  const rawStatus = searchParams.get('status');
  const statusFilter: StatusFilterValue =
    rawStatus === 'done' || rawStatus === 'in progress' || rawStatus === 'reject'
      ? rawStatus
      : 'all';
  const taskIdFromUrl = searchParams.get('task');

  const editingTask = taskIdFromUrl
    ? (tasks.find((task) => task.id === taskIdFromUrl) ?? null)
    : null;
  const isModalOpen = isCreateModalOpen || Boolean(editingTask);

  const updateQueryParams = (updates: Record<string, string | null>) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(updates).forEach(([key, value]) => {
          if (value) {
            next.set(key, value);
          } else {
            next.delete(key);
          }
        });
        return next;
      },
      { replace: true },
    );
  };

  const setSearch = (value: string) => {
    updateQueryParams({ search: value || null });
  };

  const setStatusFilter = (status: StatusFilterValue) => {
    updateQueryParams({ status: status === 'all' ? null : status });
  };

  const openCreateModal = (column?: ColumnId) => {
    updateQueryParams({ task: null });
    setDefaultColumn(column ?? columns[0]?.id ?? '');
    setIsCreateModalOpen(true);
  };

  const openEditModal = (task: BoardTask) => {
    setIsCreateModalOpen(false);
    updateQueryParams({ task: task.id });
  };

  const closeModal = () => {
    setIsCreateModalOpen(false);
    updateQueryParams({ task: null });
  };

  const handleSubmitTask = async (taskData: Omit<BoardTask, 'id'>) => {
    if (editingTask) {
      await updateTask(editingTask.id, taskData);
      closeModal();
    } else {
      await addTask(taskData);
      setIsCreateModalOpen(false);
      updateQueryParams({ search: null, task: null });
    }
  };

  const requestDeleteEditingTask = () => {
    if (editingTask) {
      setTaskToDelete(editingTask);
    }
  };

  const cancelDelete = () => {
    setTaskToDelete(null);
  };

  const confirmDelete = async () => {
    if (!taskToDelete) return;
    await deleteTask(taskToDelete.id);
    setTaskToDelete(null);
    closeModal();
  };

  const resetFilters = () => {
    updateQueryParams({ search: null, status: null });
  };

  const openColumnModal = () => {
    setIsColumnModalOpen(true);
  };

  const closeColumnModal = () => {
    setIsColumnModalOpen(false);
  };

  const handleCreateColumn = async (name: string) => {
    await addColumn(name);
    closeColumnModal();
  };

  const normalizedQuery = search.trim().toLowerCase();
  const hasActiveFilters = Boolean(normalizedQuery) || statusFilter !== 'all';

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      !normalizedQuery ||
      task.title.toLowerCase().includes(normalizedQuery) ||
      task.description.toLowerCase().includes(normalizedQuery) ||
      (task.tag && task.tag.toLowerCase().includes(normalizedQuery));

    const matchesStatus = statusFilter === 'all' || (task.status ?? 'done') === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return {
    columns,
    isLoading,
    error,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    filteredTasks,
    hasActiveFilters,
    resetFilters,
    isModalOpen,
    defaultColumn,
    editingTask,
    taskToDelete,
    isColumnModalOpen,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmitTask,
    requestDeleteEditingTask,
    cancelDelete,
    confirmDelete,
    openColumnModal,
    closeColumnModal,
    handleCreateColumn,
  };
};
