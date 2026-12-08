import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTasks } from '../context';

export const useProjects = () => {
  const { projects, project, isLoading, error, addProject } = useTasks();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleCreateProject = async (name: string) => {
    await addProject(name);
    closeModal();
  };

  const handleSelectProject = (projectId: string) => {
    navigate(`/?projectId=${projectId}`);
  };

  return {
    projects,
    activeProjectId: project?.id ?? null,
    isLoading,
    error,
    isModalOpen,
    openModal,
    closeModal,
    handleCreateProject,
    handleSelectProject,
  };
};