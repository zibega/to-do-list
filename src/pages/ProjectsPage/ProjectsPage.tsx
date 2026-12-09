import './ProjectsPage.css';
import { Button, ConfirmModal, NameModal } from '../../components';
import { useProjects } from '../../hooks';

export const ProjectsPage = () => {
  const {
    projects,
    activeProjectId,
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
  } = useProjects();

  return (
    <div className="projects-container">
      <div className="projects-header">
        <h2 className="projects-title">Projects</h2>
        <Button variant="primary" onClick={openModal}>
          + Новый проект
        </Button>
      </div>

      {error && <p className="projects-status projects-status--error">{error}</p>}

      {isLoading && projects.length === 0 ? (
        <p className="projects-status">Loading projects...</p>
      ) : (
        <div className="projects-grid">
          {projects.map((item) => {
            const isActive = item.id === activeProjectId;

            return (
              <div
                key={item.id}
                className={`project-card ${isActive ? 'project-card--active' : ''}`}
              >
                <span className="project-card-name">{item.name}</span>
                <div className="project-card-actions">
                  <Button variant="secondary" size="sm" onClick={() => openEditModal(item)}>
                    Edit
                  </Button>
                  <Button
                    variant={isActive ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => handleSelectProject(item.id)}
                  >
                    Open board
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <NameModal
          isOpen
          title={editingProject ? 'Edit project' : 'New project'}
          label="Project name"
          placeholder="Example: Marketing"
          errorText="Input project name"
          initialValue={editingProject?.name}
          onClose={closeModal}
          onSubmit={handleSubmitProject}
          onDelete={editingProject ? requestDeleteEditingProject : undefined}
        />
      )}

      {projectToDelete && (
        <ConfirmModal
          isOpen
          title="Delete project?"
          message={`Are you sure you want to delete project"${projectToDelete.name}"?`}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
};
