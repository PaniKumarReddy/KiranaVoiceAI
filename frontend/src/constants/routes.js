export const ROUTES = Object.freeze({
  HOME: "/",

  LOGIN: "/login",
  REGISTER: "/register",

  DASHBOARD: "/dashboard",

  PRODUCTS: "/products",
  CATEGORIES: "/categories",
  CUSTOMERS: "/customers",

  BILLING: "/billing",
  CREATE_BILL: "/billing/create",
  BILL_DETAILS: "/billing/:transactionId",

  PAYMENTS: "/payments",

  KHATA: "/khata",
  CUSTOMER_KHATA: "/khata/:customerId",

  INVENTORY: "/inventory",
  EXPENSES: "/expenses",
  REPORTS: "/reports",

  VOICE_ASSISTANT: "/voice-assistant",

  SHOP_SETTINGS: "/settings/shop",
  PROFILE: "/settings/profile",
  LANGUAGE_SETTINGS: "/settings/language",

  NOT_FOUND: "*",
});

export const getBillDetailsRoute = (transactionId) =>
  `/billing/${transactionId}`;

export const getCustomerKhataRoute = (customerId) =>
  `/khata/${customerId}`;