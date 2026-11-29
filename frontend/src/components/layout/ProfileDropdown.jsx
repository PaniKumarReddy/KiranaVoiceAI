import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  ChevronDown,
  UserRound,
  Store,
  Languages,
  LogOut,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import useLanguage from "../../hooks/useLanguage";

import { ROUTES } from "../../constants/routes";

import {
  getInitials,
  formatPhoneNumber,
} from "../../utils/formatters";

export default function ProfileDropdown({
  onLogout,
}) {
  const { user } = useAuth();
  const { t } = useLanguage();

  const location = useLocation();

  const [open, setOpen] = useState(false);

  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event) => {
      if (
        !containerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [open]);

  const links = [
    {
      label: t("navigation.profile"),
      path: ROUTES.PROFILE,
      icon: UserRound,
    },
    {
      label: t("navigation.shopSettings"),
      path: ROUTES.SHOP_SETTINGS,
      icon: Store,
    },
    {
      label: t("navigation.languageSettings"),
      path: ROUTES.LANGUAGE_SETTINGS,
      icon: Languages,
    },
  ];

  return (
    <div
      className="kv-profile"
      ref={containerRef}
    >
      <button
        ref={triggerRef}
        type="button"
        className="kv-profile__trigger"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-controls="kv-profile-dropdown"
        aria-label="Account options"
      >
        <div className="kv-profile__avatar">
          {getInitials(user?.fullName || "Owner")}
        </div>

        <div className="kv-profile__identity">
          <strong>
            {user?.fullName || "Shop Owner"}
          </strong>

          <span>Shop owner</span>
        </div>

        <ChevronDown
          size={15}
          className={[
            "kv-profile__chevron",
            open ? "kv-profile__chevron--open" : "",
          ].filter(Boolean).join(" ")}
        />
      </button>

      {open && (
        <div
          id="kv-profile-dropdown"
          className="kv-profile__dropdown"
        >
          <div className="kv-profile__details">
            <strong>{user?.fullName}</strong>

            <span>
              {user?.email ||
                formatPhoneNumber(user?.phoneNumber)}
            </span>
          </div>

          <div className="kv-profile__divider" />

          {links.map(
            ({ label, path, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className="kv-profile__link"
                onClick={() => setOpen(false)}
              >
                <Icon size={17} />
                <span>{label}</span>
              </Link>
            )
          )}

          <div className="kv-profile__divider" />

          <button
            type="button"
            className="kv-profile__link kv-profile__link--logout"
            onClick={() => {
              setOpen(false);
              onLogout?.();
            }}
          >
            <LogOut size={17} />
            <span>{t("navigation.logout")}</span>
          </button>
        </div>
      )}
    </div>
  );
}