import {
  createContext,
  useMemo,
  useCallback,
} from "react";

import toast, {
  Toaster,
} from "react-hot-toast";

import {
  CheckCircle2,
  CircleAlert,
  TriangleAlert,
  Info,
} from "lucide-react";

import {
  TOAST_DURATION,
} from "../constants/appConstants";

import {
  getErrorMessage,
} from "../utils/helpers";

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const success = useCallback(
    (message, options = {}) =>
      toast.success(message, {
        duration: TOAST_DURATION.SUCCESS,
        ...options,
      }),
    []
  );

  const error = useCallback(
    (message, options = {}) =>
      toast.error(message, {
        duration: TOAST_DURATION.ERROR,
        ...options,
      }),
    []
  );

  const warning = useCallback(
    (message, options = {}) =>
      toast(message, {
        duration: TOAST_DURATION.WARNING,

        icon: (
          <TriangleAlert
            size={21}
            color="var(--color-warning)"
          />
        ),

        ...options,
      }),
    []
  );

  const info = useCallback(
    (message, options = {}) =>
      toast(message, {
        duration: TOAST_DURATION.INFO,

        icon: (
          <Info
            size={21}
            color="var(--color-info)"
          />
        ),

        ...options,
      }),
    []
  );

  const loading = useCallback(
    (message = "Please wait...", options = {}) =>
      toast.loading(message, options),
    []
  );

  const dismiss = useCallback((toastId) => {
    toast.dismiss(toastId);
  }, []);

  const showApiError = useCallback(
    (err, fallback) =>
      error(
        getErrorMessage(err, fallback)
      ),
    [error]
  );

  const promise = useCallback(
    (task, messages, options = {}) =>
      toast.promise(task, messages, options),
    []
  );

  const value = useMemo(
    () => ({
      success,
      error,
      warning,
      info,
      loading,
      dismiss,
      showApiError,
      promise,
    }),
    [
      success,
      error,
      warning,
      info,
      loading,
      dismiss,
      showApiError,
      promise,
    ]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={12}
        containerStyle={{
          zIndex: 700,
        }}
        toastOptions={{
          duration: TOAST_DURATION.INFO,

          style: {
            background: "var(--color-surface)",
            color: "var(--color-text-primary)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-lg)",
            padding: "14px 16px",
            fontFamily: "var(--font-body)",
            fontSize: "14px",
            fontWeight: 500,
            boxShadow: "var(--shadow-lg)",
            maxWidth: "420px",
          },

          success: {
            icon: (
              <CheckCircle2
                size={22}
                color="var(--color-success)"
              />
            ),
          },

          error: {
            icon: (
              <CircleAlert
                size={22}
                color="var(--color-error)"
              />
            ),
          },

          loading: {
            iconTheme: {
              primary: "#1C211D",
              secondary: "#D4ED9A",
            },
          },
        }}
      />
    </ToastContext.Provider>
  );
}