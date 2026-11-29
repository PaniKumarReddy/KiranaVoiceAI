import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

import PageLoader from "../components/common/PageLoader";

import {
  ROUTES,
} from "../constants/routes";

import {
  getErrorMessage,
} from "../utils/helpers";

export default function ProtectedRoute({
  children,
}) {
  const {
    isAuthenticated,
    loading,
    authError,
    restoreSession,
    logout,
  } = useAuth();

  const location = useLocation();

  if (loading) {
    return <PageLoader />;
  }

  if (authError) {
    return (
      <div
        style={{
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: "24px",
          background: "var(--color-background)",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "440px",
            padding: "32px",
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-card)",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <AlertCircle
            size={40}
            color="var(--color-warning)"
          />

          <h2>Unable to restore your session</h2>

          <p
            style={{
              color: "var(--color-text-secondary)",
            }}
          >
            {getErrorMessage(authError)}
          </p>

          <button
            type="button"
            onClick={restoreSession}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              width: "100%",
              padding: "12px",
              border: "none",
              borderRadius: "var(--radius-button)",
              background: "var(--color-primary)",
              color: "var(--color-text-on-accent)",
              fontWeight: 600,
            }}
          >
            <RefreshCw size={18} />
            Try again
          </button>

          <button
            type="button"
            onClick={logout}
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-button)",
              background: "var(--color-surface)",
              color: "var(--color-text-primary)",
            }}
          >
            Return to login
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        replace
        state={{
          from: location,
        }}
      />
    );
  }

  return children ?? <Outlet />;
}