// src/routes/IntentRoute.jsx
import { Navigate } from 'react-router-dom';
import { consumeNavIntent } from './frontend/src/guards/NavigationGuard';

/**
 * Wraps a route and only renders it when the session holds
 * the correct nav-intent flag. Otherwise redirects to /blocked.
 */
const IntentRoute = ({ intent, children }) => {
  if (!consumeNavIntent(intent)) {
    return <Navigate to="/blocked" replace />;
  }
  return children;
};

export default IntentRoute;