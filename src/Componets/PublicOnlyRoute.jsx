import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { resolvePostAuthDestination } from "../utils/authRedirect";
import { AuthSessionState } from "./ui/LoadingStates";

/**
 * PublicOnlyRoute:
 * For /login and /register. Waits for session verification without flashing
 * the login form to already-authenticated users.
 */
export default function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthSessionState label="Checking your session..." />;
  }

  if (isAuthenticated) {
    const destination = resolvePostAuthDestination(location);
    return <Navigate to={destination} replace />;
  }

  return children;
}
