import {
  useState,
  useEffect,
} from "react";

import {
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Store,
  CircleAlert,
  RefreshCw,
} from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";

import FloatingVoiceButton from "../components/layout/FloatingVoiceButton";

import ConfirmDialog from "../components/common/ConfirmDialog";
import EmptyState from "../components/common/EmptyState";
import PageLoader from "../components/common/PageLoader";

import useAuth from "../hooks/useAuth";
import useShop from "../hooks/useShop";
import useUI from "../hooks/useUI";
import useToast from "../hooks/useToast";
import useLanguage from "../hooks/useLanguage";

import { ROUTES } from "../constants/routes";

import { getErrorMessage } from "../utils/helpers";

import "../styles/layout.css";

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const { logout } = useAuth();

  const {
    shopId,
    hasShop,
    loading,
    error,
    refreshShops,
  } = useShop();

  const {
    sidebarCollapsed,
    isMobile,
    mobileSidebarOpen,
  } = useUI();

  const { success } = useToast();
  const { t } = useLanguage();

  const [logoutDialogOpen, setLogoutDialogOpen] =
    useState(false);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  const handleLogout = () => {
    setLogoutDialogOpen(false);

    logout();

    success("You have been logged out successfully.");

    navigate(ROUTES.LOGIN, {
      replace: true,
    });
  };

  const accountPage = [
    ROUTES.SHOP_SETTINGS,
    ROUTES.PROFILE,
    ROUTES.LANGUAGE_SETTINGS,
  ].includes(location.pathname);

  const renderContent = () => {
    if (loading) {
      return (
        <PageLoader
          fullScreen={false}
          message="Preparing your workspace..."
        />
      );
    }

    if (error && !accountPage) {
      return (
        <EmptyState
          icon={CircleAlert}
          title="Unable to load your workspace"
          description={getErrorMessage(error)}
          actionLabel={t("common.retry")}
          actionIcon={RefreshCw}
          onAction={refreshShops}
        />
      );
    }

    if (!hasShop && !accountPage) {
      return (
        <EmptyState
          icon={Store}
          title="No active shop found"
          description="Create or activate a shop to start managing your business."
          actionLabel={t("navigation.shopSettings")}
          onAction={() => navigate(ROUTES.SHOP_SETTINGS)}
        />
      );
    }

    return (
      <Outlet key={shopId ?? "account"} />
    );
  };

  return (
    <div
      className={[
        "kv-app-layout",
        sidebarCollapsed && !isMobile
          ? "kv-app-layout--collapsed"
          : "",
        isMobile ? "kv-app-layout--mobile" : "",
      ].filter(Boolean).join(" ")}
    >
      <Sidebar
        onLogout={() => setLogoutDialogOpen(true)}
      />

      <div
        className="kv-app-workspace"
        inert={
          isMobile && mobileSidebarOpen
            ? true
            : undefined
        }
      >
        <Header
          onLogout={() => setLogoutDialogOpen(true)}
        />

        <main
          id="main-content"
          className="kv-main-content"
        >
          <div className="kv-content-container">
            {renderContent()}
          </div>
        </main>

        <FloatingVoiceButton />
      </div>

      <ConfirmDialog
        open={logoutDialogOpen}
        title="Logout from KiranaVoice AI?"
        message="You will need to sign in again to access your business workspace."
        confirmText={t("navigation.logout")}
        cancelText={t("common.cancel")}
        variant="danger"
        onConfirm={handleLogout}
        onCancel={() => setLogoutDialogOpen(false)}
      />
    </div>
  );
}