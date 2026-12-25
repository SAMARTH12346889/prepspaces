import React from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthErrorState, DashboardSkeleton } from "./ui/LoadingStates";

/**
 * ProtectedRoute:
 * Never renders protected dashboard content before /api/auth/me confirms the session.
 * Shows a layout-matched System A skeleton while verifying, a retryable error screen
 * on timeout/network failure, and redirects cleanly to /login when unauthorized.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, sessionError, retrySessionVerification } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (sessionError && !isAuthenticated) {
    return (
      <AuthErrorState
        message={sessionError}
        onRetry={retrySessionVerification}
        onSignIn={() => {
          const returnTo = `${location.pathname || "/"}${location.search || ""}`;
          navigate("/login", { state: { from: returnTo }, replace: true });
        }}
      />
    );
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname || "/"}${location.search || ""}`;
    return <Navigate to="/login" state={{ from: returnTo }} replace />;
  }

  return children;
}
