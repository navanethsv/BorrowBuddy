import { Navigate } from 'react-router-dom';

// Redirects to the login page if no token is saved in localStorage
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
