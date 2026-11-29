import {
  createContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
} from "react";

import {
  STORAGE_KEYS,
} from "../constants/appConstants";

import {
  getStorageItem,
  setStorageItem,
} from "../utils/storage";

export const UIContext = createContext(null);

const MOBILE_BREAKPOINT = 1024;

export function UIProvider({ children }) {
  const [
    sidebarCollapsed,
    setSidebarCollapsed,
  ] = useState(() =>
    Boolean(
      getStorageItem(
        STORAGE_KEYS.SIDEBAR_COLLAPSED,
        false
      )
    )
  );

  const [
    mobileSidebarOpen,
    setMobileSidebarOpen,
  ] = useState(false);

  const [isMobile, setIsMobile] = useState(
    () => window.innerWidth < MOBILE_BREAKPOINT
  );

  useEffect(() => {
    setStorageItem(
      STORAGE_KEYS.SIDEBAR_COLLAPSED,
      sidebarCollapsed
    );
  }, [sidebarCollapsed]);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${MOBILE_BREAKPOINT - 1}px)`
    );

    const handleChange = (event) => {
      setIsMobile(event.matches);

      if (!event.matches) {
        setMobileSidebarOpen(false);
      }
    };

    setIsMobile(mediaQuery.matches);

    mediaQuery.addEventListener(
      "change",
      handleChange
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleChange
      );
    };
  }, []);

  const toggleSidebar = useCallback(() => {
    if (isMobile) {
      setMobileSidebarOpen(
        (previous) => !previous
      );
    } else {
      setSidebarCollapsed(
        (previous) => !previous
      );
    }
  }, [isMobile]);

  const collapseSidebar = useCallback(() => {
    setSidebarCollapsed(true);
  }, []);

  const expandSidebar = useCallback(() => {
    setSidebarCollapsed(false);
  }, []);

  const openMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(true);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      sidebarCollapsed,
      mobileSidebarOpen,
      isMobile,

      toggleSidebar,
      collapseSidebar,
      expandSidebar,
      openMobileSidebar,
      closeMobileSidebar,
    }),
    [
      sidebarCollapsed,
      mobileSidebarOpen,
      isMobile,
      toggleSidebar,
      collapseSidebar,
      expandSidebar,
      openMobileSidebar,
      closeMobileSidebar,
    ]
  );

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  );
}