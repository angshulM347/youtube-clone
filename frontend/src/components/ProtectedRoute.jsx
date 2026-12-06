import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "./Loader.jsx";

// Sends signed-out users to /login and brings them back afterwards.
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, checking } = useAuth();
  const location = useLocation();

  if (checking) return <Loader />;
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
};

export default ProtectedRoute;
