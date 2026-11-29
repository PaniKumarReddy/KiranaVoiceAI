import {
  Menu,
  CalendarDays,
} from "lucide-react";

import ShopSelector from "./ShopSelector";
import ProfileDropdown from "./ProfileDropdown";

import LanguageSelector from "../common/LanguageSelector";

import useUI from "../../hooks/useUI";
import useLanguage from "../../hooks/useLanguage";

export default function Header({ onLogout }) {
  const {
    isMobile,
    mobileSidebarOpen,
    toggleSidebar,
  } = useUI();

  const { languageConfig } = useLanguage();

  const currentDate = new Intl.DateTimeFormat(
    languageConfig?.locale || "en-IN",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  ).format(new Date());

  return (
    <header className="kv-header">
      <div className="kv-header__left">
        {isMobile && (
          <button
            type="button"
            className="kv-header__menu"
            onClick={toggleSidebar}
            aria-label="Open navigation"
            aria-expanded={mobileSidebarOpen}
            aria-controls={
              mobileSidebarOpen
                ? "kv-sidebar"
                : undefined
            }
          >
            <Menu size={23} />
          </button>
        )}

        <ShopSelector />
      </div>

      <div className="kv-header__right">
        <div className="kv-header__date">
          <CalendarDays size={17} />
          <span>{currentDate}</span>
        </div>

        <LanguageSelector />

        <div className="kv-header__divider" />

        <ProfileDropdown onLogout={onLogout} />
      </div>
    </header>
  );
}