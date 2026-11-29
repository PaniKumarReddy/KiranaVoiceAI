import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

/* AUTHENTICATION */

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

/* DASHBOARD */

import Dashboard from "./pages/dashboard/Dashboard";

/* PRODUCT MANAGEMENT */

import Products from "./pages/products/Products";
import Categories from "./pages/categories/Categories";

/* CUSTOMER MANAGEMENT */

import Customers from "./pages/customers/Customers";

/* BILLING */

import Billing from "./pages/billing/Billing";
import CreateBill from "./pages/billing/CreateBill";
import BillDetails from "./pages/billing/BillDetails";

/* PAYMENTS */

import Payments from "./pages/payments/Payments";

/* DIGITAL KHATA */

import Khata from "./pages/khata/Khata";
import CustomerKhata from "./pages/khata/CustomerKhata";

/* INVENTORY */

import Inventory from "./pages/inventory/Inventory";

/* EXPENSES */

import Expenses from "./pages/expenses/Expenses";

/* REPORTS */

import Reports from "./pages/reports/Reports";

/* VOICE ASSISTANT */

import VoiceAssistant from "./pages/voice/VoiceAssistant";

/* SETTINGS */

import ShopSettings from "./pages/settings/ShopSettings";
import Profile from "./pages/settings/Profile";
import LanguageSettings from "./pages/settings/LanguageSettings";

/* ROUTES AND LAYOUT */

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

import MainLayout from "./layouts/MainLayout";

import { ROUTES } from "./constants/routes";

export default function App() {
  return (
    <Routes>

      {/* DEFAULT ROUTE */}

      <Route
        path={ROUTES.HOME}
        element={
          <Navigate
            to={ROUTES.DASHBOARD}
            replace
          />
        }
      />

      {/* PUBLIC ROUTES */}

      <Route element={<PublicRoute />}>

        <Route
          path={ROUTES.LOGIN}
          element={<Login />}
        />

        <Route
          path={ROUTES.REGISTER}
          element={<Register />}
        />

      </Route>

      {/* PROTECTED ROUTES */}

      <Route element={<ProtectedRoute />}>

        <Route element={<MainLayout />}>

          {/* DASHBOARD */}

          <Route
            path={ROUTES.DASHBOARD}
            element={<Dashboard />}
          />

          {/* PRODUCTS */}

          <Route
            path={ROUTES.PRODUCTS}
            element={<Products />}
          />

          {/* CATEGORIES */}

          <Route
            path={ROUTES.CATEGORIES}
            element={<Categories />}
          />

          {/* CUSTOMERS */}

          <Route
            path={ROUTES.CUSTOMERS}
            element={<Customers />}
          />

          {/* BILLING */}

          <Route
            path={ROUTES.BILLING}
            element={<Billing />}
          />

          <Route
            path={ROUTES.CREATE_BILL}
            element={<CreateBill />}
          />

          <Route
            path={ROUTES.BILL_DETAILS}
            element={<BillDetails />}
          />

          {/* PAYMENTS */}

          <Route
            path={ROUTES.PAYMENTS}
            element={<Payments />}
          />

          {/* DIGITAL KHATA */}

          <Route
            path={ROUTES.KHATA}
            element={<Khata />}
          />

          <Route
            path={ROUTES.CUSTOMER_KHATA}
            element={<CustomerKhata />}
          />

          {/* INVENTORY */}

          <Route
            path={ROUTES.INVENTORY}
            element={<Inventory />}
          />

          {/* EXPENSES */}

          <Route
            path={ROUTES.EXPENSES}
            element={<Expenses />}
          />

          {/* REPORTS */}

          <Route
            path={ROUTES.REPORTS}
            element={<Reports />}
          />

          {/* VOICE ASSISTANT */}

          <Route
            path={ROUTES.VOICE_ASSISTANT}
            element={<VoiceAssistant />}
          />

          {/* SHOP SETTINGS */}

          <Route
            path={ROUTES.SHOP_SETTINGS}
            element={<ShopSettings />}
          />

          {/* USER PROFILE */}

          <Route
            path={ROUTES.PROFILE}
            element={<Profile />}
          />

          {/* LANGUAGE SETTINGS */}

          <Route
            path={ROUTES.LANGUAGE_SETTINGS}
            element={<LanguageSettings />}
          />

        </Route>

      </Route>

      {/* UNKNOWN ROUTES */}

      <Route
        path="*"
        element={
          <Navigate
            to={ROUTES.DASHBOARD}
            replace
          />
        }
      />

    </Routes>
  );
}