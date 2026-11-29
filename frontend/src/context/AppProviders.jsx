import { AuthProvider } from "./AuthContext";
import { ShopProvider } from "./ShopContext";
import { LanguageProvider } from "./LanguageContext";
import { UIProvider } from "./UIContext";
import { ToastProvider } from "./ToastContext";

import "../i18n";

export default function AppProviders({
  children,
}) {
  return (
    <AuthProvider>
      <ShopProvider>
        <LanguageProvider>
          <UIProvider>
            <ToastProvider>
              {children}
            </ToastProvider>
          </UIProvider>
        </LanguageProvider>
      </ShopProvider>
    </AuthProvider>
  );
}