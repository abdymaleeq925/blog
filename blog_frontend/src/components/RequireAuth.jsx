import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

import Loader from './Loader';

/**
 * Renders children only for logged-in users; others are sent to the login page.
 * While the stored token is being checked, a loader is shown instead of redirecting.
 */
const RequireAuth = ({ children }) => {
  const { isLoggedIn, isChecking } = useSelector((state) => state.auth);
  const location = useLocation();

  if (isChecking) return <Loader />;
  if (!isLoggedIn) {
    return <Navigate to="/profile/registration" replace state={{ from: location.pathname }} />;
  }
  return children;
};

export default RequireAuth;
