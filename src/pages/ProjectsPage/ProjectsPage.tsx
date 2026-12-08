import './ProjectsPage.css';
import { Button, NameModal } from '../../components';
import { useProjects } from '../../hooks';

export const ProjectsPage = () => {
  const {
    projects,
    activeProjectId,
    isLoading,
    error,
    isModalOpen,
    openModal,
    closeModal,
    handleCreateProject,
    handleSelectProject,
  } = useProjects();

  return (
    <div className="projects-container">
      <div className="projects-header">
        <h2 className="projects-title">Projects</h2>
        <Button variant="primary" onClick={openModal}>
          + New project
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
                <Button
                  variant={isActive ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => handleSelectProject(item.id)}
                >
                  Open board
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <NameModal
          isOpen
          title="New project"
          label="Project name"
          placeholder="Example: Marketing"
          errorText="Input project"
          onClose={closeModal}
          onSubmit={handleCreateProject}
        />
      )}
    </div>
  );
};
