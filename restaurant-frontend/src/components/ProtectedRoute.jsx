import { Navigate, useLocation } from "react-router-dom";
import { sesionValida, getRol, rutaLogin } from "../auth";

// Shows the page only if the user is logged in with one of the allowed roles.
// Otherwise redirects to that screen's login page.
function ProtectedRoute({ children, roles }) {
  const location = useLocation();

  if (!sesionValida() || !roles.includes(getRol())) {
    return <Navigate to={rutaLogin(location.pathname)} replace />;
  }

  return children;
}

export default ProtectedRoute;
