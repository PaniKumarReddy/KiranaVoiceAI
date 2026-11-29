import { useEffect, useRef } from "react";

import {
  NavLink,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  ReceiptText,
  Mic,
  Package,
  Tags,
  UsersRound,
  Warehouse,
  BookOpen,
  Wallet,
  Banknote,
  ChartNoAxesCombined,
  Store,
  UserRound,
  Languages,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";

import BrandLogo from "../common/BrandLogo";

import useUI from "../../hooks/useUI";
import useLanguage from "../../hooks/useLanguage";

import { ROUTES } from "../../constants/routes";

const NAVIGATION_GROUPS = [
  {
    label: "navigation.main",
    items: [
      {
        label: "navigation.dashboard",
        path: ROUTES.DASHBOARD,
        icon: LayoutDashboard,
      },
      {
        label: "navigation.billing",
        path: ROUTES.BILLING,
        icon: ReceiptText,
      },
      {
        label: "navigation.voiceAssistant",
        path: ROUTES.VOICE_ASSISTANT,
        icon: Mic,
      },
    ],
  },
  {
    label: "navigation.business",
    items: [
      {
        label: "navigation.products",
        path: ROUTES.PRODUCTS,
        icon: Package,
      },
      {
        label: "navigation.categories",
        path: ROUTES.CATEGORIES,
        icon: Tags,
      },
      {
        label: "navigation.customers",
        path: ROUTES.CUSTOMERS,
        icon: UsersRound,
      },
      {
        label: "navigation.inventory",
        path: ROUTES.INVENTORY,
        icon: Warehouse,
      },
    ],
  },
  {
    label: "navigation.finance",
    items: [
      {
        label: "navigation.khata",
        path: ROUTES.KHATA,
        icon: BookOpen,
      },
      {
        label: "navigation.payments",
        path: ROUTES.PAYMENTS,
        icon: Wallet,
      },
      {
        label: "navigation.expenses",
        path: ROUTES.EXPENSES,
        icon: Banknote,
      },
      {
        label: "navigation.reports",
        path: ROUTES.REPORTS,
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    label: "navigation.account",
    items: [
      {
        label: "navigation.shopSettings",
        path: ROUTES.SHOP_SETTINGS,
        icon: Store,
      },
      {
        label: "navigation.profile",
        path: ROUTES.PROFILE,
        icon: UserRound,
      },
      {
        label: "navigation.languageSettings",
        path: ROUTES.LANGUAGE_SETTINGS,
        icon: Languages,
      },
    ],
  },
];

export default function Sidebar({ onLogout }) {
  const location = useLocation();

  const { t } = useLanguage();

  const {
    sidebarCollapsed,
    mobileSidebarOpen,
    isMobile,
    toggleSidebar,
    closeMobileSidebar,
  } = useUI();

  const sidebarRef = useRef(null);

  const collapsed = !isMobile && sidebarCollapsed;

  useEffect(() => {
    closeMobileSidebar();
  }, [location.pathname, closeMobileSidebar]);

  useEffect(() => {
    if (!isMobile || !mobileSidebarOpen) return;

    const previousFocus = document.activeElement;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    sidebarRef.current
      ?.querySelector("button")
      ?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMobileSidebar();
      }

      if (event.key === "Tab") {
        const elements =
          sidebarRef.current?.querySelectorAll(
            "button:not([disabled]), a[href]"
          );

        if (!elements?.length) return;

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, [
    isMobile,
    mobileSidebarOpen,
    closeMobileSidebar,
  ]);

  if (isMobile && !mobileSidebarOpen) {
    return null;
  }

  return (
    <>
      {isMobile && mobileSidebarOpen && (
        <div
          className="kv-sidebar-overlay"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        ref={sidebarRef}
        id="kv-sidebar"
        className={[
          "kv-sidebar",
          collapsed ? "kv-sidebar--collapsed" : "",
          isMobile ? "kv-sidebar--mobile" : "",
        ].filter(Boolean).join(" ")}
        role={isMobile ? "dialog" : undefined}
        aria-modal={isMobile ? true : undefined}
        aria-label="Main navigation"
      >
        <div className="kv-sidebar__brand">
          <BrandLogo light compact={collapsed} />

          {isMobile && (
            <button
              type="button"
              className="kv-sidebar__toggle"
              onClick={closeMobileSidebar}
              aria-label={t("common.close")}
            >
              <X size={21} />
            </button>
          )}
        </div>

        {!isMobile && (
          <button
            type="button"
            className="kv-sidebar__collapse"
            onClick={toggleSidebar}
            aria-label={
              collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            title={
              collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
          >
            {collapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <>
                <PanelLeftClose size={17} />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        )}

        <nav className="kv-sidebar__navigation">
          {NAVIGATION_GROUPS.map((group) => (
            <div
              className="kv-sidebar__group"
              key={group.label}
            >
              {!collapsed && (
                <p className="kv-sidebar__group-title">
                  {t(group.label)}
                </p>
              )}

              {group.items.map(
                ({ label, path, icon: Icon }) => (
                  <NavLink
                    key={path}
                    to={path}
                    end={path === ROUTES.DASHBOARD}
                    title={collapsed ? t(label) : undefined}
                    aria-label={t(label)}
                    className={({ isActive }) =>
                      [
                        "kv-sidebar__link",
                        isActive
                          ? "kv-sidebar__link--active"
                          : "",
                      ].filter(Boolean).join(" ")
                    }
                  >
                    <Icon size={19} strokeWidth={1.8} />

                    {!collapsed && (
                      <span>{t(label)}</span>
                    )}
                  </NavLink>
                )
              )}
            </div>
          ))}
        </nav>

        <div className="kv-sidebar__footer">
          <button
            type="button"
            className="kv-sidebar__logout"
            onClick={() => {
              closeMobileSidebar();
              onLogout?.();
            }}
            title={t("navigation.logout")}
            aria-label={t("navigation.logout")}
          >
            <LogOut size={19} />

            {!collapsed && (
              <span>{t("navigation.logout")}</span>
            )}
          </button>

          {!collapsed && (
            <p className="kv-sidebar__tagline">
              {t("app.tagline")}
            </p>
          )}
        </div>
      </aside>
    </>
  );
}