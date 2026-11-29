import React from "react";
import ReactDOM from "react-dom/client";

import { BrowserRouter } from "react-router-dom";

import App from "./App";

import AppProviders from "./context/AppProviders";

/* INTERNATIONALIZATION */

import "./i18n";

/* GLOBAL STYLES */

import "./styles/global.css";

/* FINAL RESPONSIVE STYLES */

import "./styles/responsive.css";

import "./styles/charts.css";

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>

    <BrowserRouter>

      <AppProviders>

        <App />

      </AppProviders>

    </BrowserRouter>

  </React.StrictMode>
);