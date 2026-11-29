import {
  Navigate,
  Outlet,
} from "react-router-dom";

import useAuth from "../hooks/useAuth";

import PageLoader from "../components/common/PageLoader";

import {
  ROUTES,
} from "../constants/routes";

export default function PublicRoute({
  children,
}) {
  const {
    isAuthenticated,
    loading,
  } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.DASHBOARD}
        replace
      />
    );
  }

  return children ?? <Outlet />;
}