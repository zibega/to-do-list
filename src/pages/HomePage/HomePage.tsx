import './HomePage.css';
import { ConfirmModal, TaskModal } from '../../components';
import { TaskBoard } from '../../components/TaskBoard';
import { TaskFilters } from '../../components/TaskFilters';
import { DEFAULT_TASK_AVATARS, STATUS_FILTER_OPTIONS } from '../../data/board';
import { useBoard } from '../../hooks';
import { NameModal } from '../../components';

export const HomePage = () => {
  const {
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
    openColumnModal,
    isColumnModalOpen,
    closeColumnModal,
    handleCreateColumn,
  } = useBoard();

  return (
    <div className="home-container">
      <TaskFilters
        search={search}
        statusFilter={statusFilter}
        statusOptions={STATUS_FILTER_OPTIONS}
        onSearchChange={setSearch}
        onStatusFilterChange={setStatusFilter}
        onResetFilters={resetFilters}
        onNewItemClick={() => openCreateModal()}
      />

      {error && <p className="home-status home-status--error">{error}</p>}

      {isLoading ? (
        <p className="home-status">Loading board</p>
      ) : (
        <TaskBoard
          columns={columns}
          tasks={filteredTasks}
          emptyText={hasActiveFilters ? 'Nothing found' : 'No tasks yet'}
          onAddColumnTask={openCreateModal}
          onTaskClick={openEditModal}
          onAddColumn={openColumnModal}
          resetScrollKey={`${search}|${statusFilter}`}
        />
      )}
      {isColumnModalOpen && (
        <NameModal
          isOpen
          title="New column"
          label="Column name"
          placeholder="Example: Blocked"
          errorText="Input column name"
          onClose={closeColumnModal}
          onSubmit={handleCreateColumn}
        />
      )}
      {isModalOpen && (
        <TaskModal
          isOpen
          columns={columns}
          defaultColumn={defaultColumn}
          initialTask={editingTask}
          defaultAvatars={DEFAULT_TASK_AVATARS}
          onClose={closeModal}
          onSubmit={handleSubmitTask}
          onDelete={requestDeleteEditingTask}
        />
      )}

      {taskToDelete && (
        <ConfirmModal
          isOpen
          title="Delete task?"
          message={`Are you sure you want to delete"${taskToDelete.title}"?`}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
};
