import { useState } from 'react';
import { useNavigate } from 'react-router';
import { TodoistProject } from '../api/todoistApi';
import { useTasks } from '../context';

export const useProjects = () => {
  const { projects, project, isLoading, error, addProject, updateProject, deleteProject } =
    useTasks();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<TodoistProject | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<TodoistProject | null>(null);

  const openModal = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const openEditModal = (targetProject: TodoistProject) => {
    setEditingProject(targetProject);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProject(null);
  };

  const handleSubmitProject = async (name: string) => {
    if (editingProject) {
      await updateProject(editingProject.id, name);
    } else {
      await addProject(name);
    }
    closeModal();
  };

  const requestDeleteEditingProject = () => {
    if (editingProject) {
      setProjectToDelete(editingProject);
    }
  };

  const cancelDelete = () => {
    setProjectToDelete(null);
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;
    await deleteProject(projectToDelete.id);
    setProjectToDelete(null);
    closeModal();
  };

  const handleSelectProject = (projectId: string) => {
    navigate(`/projects/${projectId}`);
  };

  return {
    projects,
    activeProjectId: project?.id ?? null,
    isLoading,
    error,
    isModalOpen,
    editingProject,
    projectToDelete,
    openModal,
    openEditModal,
    closeModal,
    handleSubmitProject,
    requestDeleteEditingProject,
    cancelDelete,
    confirmDelete,
    handleSelectProject,
  };
};