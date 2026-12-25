import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * ProtectedRoute:
 * Requires the student to be authenticated.
 * If user is not logged in, redirects to /login and saves current route in location.state.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center p-6 text-[#555555] antialiased font-sans">
        <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl border border-[#E5E5E5] shadow-xs">
          <div className="w-4 h-4 rounded-full border-2 border-[#D4D4D8] border-t-[#FF6B2C] animate-spin" />
          <span className="text-xs font-bold text-[#555555]">Verifying secure session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname || "/"}${location.search || ""}`;
    return <Navigate to="/login" state={{ from: returnTo }} replace />;
  }

  return children;
}
