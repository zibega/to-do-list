import moment from 'moment';
import { useNavigate } from 'react-router';
import { Button } from '../../components';
import { useAuth } from '../../context';
import './UserPage.css';

export const UserPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const avatarLetter = user.username.charAt(0).toUpperCase();
  const formattedDate = moment(user.createdAt).format('MMM D, YYYY');

  return (
    <div className="user-page">
      <div className="user-card">
        <div className="user-card-header">
          <div className="user-avatar">{avatarLetter}</div>
          <div className="user-heading">
            <h2 className="user-name">{user.username}</h2>
            <span className="user-role">{user.role}</span>
          </div>
        </div>

        <div className="user-info-list">
          <div className="user-info-row">
            <span className="user-info-label">Username</span>
            <span className="user-info-value">{user.username}</span>
          </div>

          <div className="user-info-row">
            <span className="user-info-label">Email</span>
            <span className="user-info-value">{user.email ?? 'No email'}</span>
          </div>

          <div className="user-info-row">
            <span className="user-info-label">Role</span>
            <span className="user-info-value">{user.role}</span>
          </div>

          <div className="user-info-row">
            <span className="user-info-label">Created at</span>
            <span className="user-info-value">{formattedDate}</span>
          </div>

          <div className="user-info-row">
            <span className="user-info-label">ID</span>
            <span className="user-info-value user-info-value--id">{user.id}</span>
          </div>
        </div>

        <div className="user-card-actions">
          <Button variant="secondary" onClick={() => navigate('/projects')}>
            To Projects
          </Button>
          <Button variant="danger" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
};
