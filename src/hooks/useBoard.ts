import { useState } from 'react';
import { BoardTask, ColumnId } from '../components/TaskBoard';
import { StatusFilterValue } from '../components/TaskFilters';
import { useTasks } from '../context';

export const useBoard = () => {
  const { columns, tasks, isLoading, error, addColumn, addTask, updateTask, deleteTask } = useTasks();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [defaultColumn, setDefaultColumn] = useState<ColumnId>('');
  const [editingTask, setEditingTask] = useState<BoardTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<BoardTask | null>(null);

  const openCreateModal = (column?: ColumnId) => {
    setEditingTask(null);
    setDefaultColumn(column ?? columns[0]?.id ?? '');
    setIsModalOpen(true);
  };

  const openEditModal = (task: BoardTask) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSubmitTask = async (taskData: Omit<BoardTask, 'id'>) => {
    if (editingTask) {
      await updateTask(editingTask.id, taskData);
    } else {
      await addTask(taskData);
      setSearch('');
    }
    closeModal();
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
    setSearch('');
    setStatusFilter('all');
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

  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);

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
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmitTask,
    requestDeleteEditingTask,
    cancelDelete,
    confirmDelete,
    isColumnModalOpen,
    openColumnModal,
    closeColumnModal,
    handleCreateColumn,
  };
};
