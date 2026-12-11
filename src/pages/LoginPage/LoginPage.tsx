import { Link, useNavigate } from 'react-router';
import './LoginPage.css';
import { LoginForm } from '../../wrappers';


export const LoginPage = () => {
  
  const navigate = useNavigate();

  return (
    <div className="page login-page">
      <LoginForm onSuccess={() => navigate('/projects')} />
      <Link to="/projects" className="login-back-link">
        ← Back to main
      </Link>
    </div>
  );
};
