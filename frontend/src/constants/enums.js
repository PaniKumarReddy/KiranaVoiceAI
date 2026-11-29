export const Language = Object.freeze({
  ENGLISH: "ENGLISH",
  HINDI: "HINDI",
  TELUGU: "TELUGU",
  KANNADA: "KANNADA",
  TAMIL: "TAMIL",
});

export const ProductUnit = Object.freeze({
  BAG: "BAG",
  BOTTLE: "BOTTLE",
  BOX: "BOX",
  DOZEN: "DOZEN",
  GRAM: "GRAM",
  KG: "KG",
  LITRE: "LITRE",
  ML: "ML",
  PACKET: "PACKET",
  PIECE: "PIECE",
});

export const PaymentMethod = Object.freeze({
  BANK_TRANSFER: "BANK_TRANSFER",
  CARD: "CARD",
  CASH: "CASH",
  CREDIT: "CREDIT",
  MIXED: "MIXED",
  UPI: "UPI",
});

export const PaymentStatus = Object.freeze({
  PAID: "PAID",
  PARTIALLY_PAID: "PARTIALLY_PAID",
  UNPAID: "UNPAID",
});

export const TransactionStatus = Object.freeze({
  CANCELLED: "CANCELLED",
  CONFIRMED: "CONFIRMED",
  DRAFT: "DRAFT",
  PENDING_CONFIRMATION: "PENDING_CONFIRMATION",
});

export const ExpenseCategory = Object.freeze({
  ELECTRICITY: "ELECTRICITY",
  INTERNET: "INTERNET",
  MAINTENANCE: "MAINTENANCE",
  MARKETING: "MARKETING",
  OTHER: "OTHER",
  PACKAGING: "PACKAGING",
  RENT: "RENT",
  SALARY: "SALARY",
  TRANSPORT: "TRANSPORT",
  WATER: "WATER",
});

export const InventoryMovementType = Object.freeze({
  ADJUSTMENT: "ADJUSTMENT",
  CUSTOMER_RETURN: "CUSTOMER_RETURN",
  DAMAGED: "DAMAGED",
  EXPIRED: "EXPIRED",
  INITIAL_STOCK: "INITIAL_STOCK",
  PURCHASE: "PURCHASE",
  SALE: "SALE",
  SUPPLIER_RETURN: "SUPPLIER_RETURN",
});

export const VoiceIntent = Object.freeze({
  ADD_CUSTOMER: "ADD_CUSTOMER",
  ADD_EXPENSE: "ADD_EXPENSE",
  ADD_ITEM: "ADD_ITEM",
  ADD_PRODUCT: "ADD_PRODUCT",
  ADD_STOCK: "ADD_STOCK",
  APPLY_DISCOUNT: "APPLY_DISCOUNT",
  CANCEL: "CANCEL",
  CHECK_DAILY_PROFIT: "CHECK_DAILY_PROFIT",
  CHECK_DAILY_SALES: "CHECK_DAILY_SALES",
  CHECK_LOW_STOCK: "CHECK_LOW_STOCK",
  CHECK_PENDING_BALANCE: "CHECK_PENDING_BALANCE",
  CHECK_PENDING_PAYMENTS: "CHECK_PENDING_PAYMENTS",
  CHECK_PRODUCT_PRICE: "CHECK_PRODUCT_PRICE",
  CHECK_STOCK: "CHECK_STOCK",
  CHECK_TOTAL_CUSTOMERS: "CHECK_TOTAL_CUSTOMERS",
  COLLECT_PENDING_PAYMENT: "COLLECT_PENDING_PAYMENT",
  CONFIRM: "CONFIRM",
  CORRECT: "CORRECT",
  CREATE_BILL: "CREATE_BILL",
  GREETING: "GREETING",
  HELP: "HELP",
  RECORD_PAYMENT: "RECORD_PAYMENT",
  REMOVE_ITEM: "REMOVE_ITEM",
  SEARCH_CUSTOMER: "SEARCH_CUSTOMER",
  SEARCH_PRODUCT: "SEARCH_PRODUCT",
  UNKNOWN: "UNKNOWN",
  UPDATE_PRODUCT: "UPDATE_PRODUCT",
  UPDATE_QUANTITY: "UPDATE_QUANTITY",
  VIEW_BILL: "VIEW_BILL",
  VIEW_EXPENSES: "VIEW_EXPENSES",
  VIEW_REPORT: "VIEW_REPORT",
});

export const PRODUCT_UNIT_LABELS = Object.freeze({
  BAG: "Bag",
  BOTTLE: "Bottle",
  BOX: "Box",
  DOZEN: "Dozen",
  GRAM: "g",
  KG: "kg",
  LITRE: "L",
  ML: "ml",
  PACKET: "Packet",
  PIECE: "Piece",
});

export const PAYMENT_METHOD_LABELS = Object.freeze({
  BANK_TRANSFER: "Bank Transfer",
  CARD: "Card",
  CASH: "Cash",
  CREDIT: "Credit",
  MIXED: "Mixed Payment",
  UPI: "UPI",
});

export const PAYMENT_STATUS_LABELS = Object.freeze({
  PAID: "Paid",
  PARTIALLY_PAID: "Partially Paid",
  UNPAID: "Unpaid",
});

export const TRANSACTION_STATUS_LABELS = Object.freeze({
  CANCELLED: "Cancelled",
  CONFIRMED: "Confirmed",
  DRAFT: "Draft",
  PENDING_CONFIRMATION: "Pending Confirmation",
});

export const EXPENSE_CATEGORY_LABELS = Object.freeze({
  ELECTRICITY: "Electricity",
  INTERNET: "Internet",
  MAINTENANCE: "Maintenance",
  MARKETING: "Marketing",
  OTHER: "Other",
  PACKAGING: "Packaging",
  RENT: "Rent",
  SALARY: "Salary",
  TRANSPORT: "Transport",
  WATER: "Water",
});

export const INVENTORY_MOVEMENT_LABELS = Object.freeze({
  ADJUSTMENT: "Stock Adjustment",
  CUSTOMER_RETURN: "Customer Return",
  DAMAGED: "Damaged Stock",
  EXPIRED: "Expired Stock",
  INITIAL_STOCK: "Initial Stock",
  PURCHASE: "Stock Purchase",
  SALE: "Sale",
  SUPPLIER_RETURN: "Supplier Return",
});