import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  ArrowLeft,
  Plus,
  Minus,
  Search,
  Trash2,
  Mic,
  Save,
  CheckCircle2,
  LoaderCircle,
  ShoppingBasket,
  TriangleAlert,
  UserRound,
} from "lucide-react";

import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader";
import useShop from "../../hooks/useShop";

import {
  getActiveProducts,
} from "../../services/productService";

import {
  getActiveCustomers,
} from "../../services/customerService";

import {
  createBill,
  confirmBill,
} from "../../services/billingService";

import {
  formatApiDate,
  formatCurrency,
  formatQuantity,
  formatPercentage,
  formatEnumLabel,
} from "../../utils/formatters";

import {
  generateRequestId,
  getErrorMessage,
} from "../../utils/helpers";

import {
  isValidMoney,
  isValidQuantity,
} from "../../utils/validators";

import {
  ROUTES,
  getBillDetailsRoute,
} from "../../constants/routes";

import "../../styles/billing.css";

const roundMoney = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

export default function CreateBill() {
  const { shopId } = useShop();

  return <BillWorkspace key={shopId || "none"} shopId={shopId} />;
}

function BillWorkspace({ shopId }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [customerId, setCustomerId] = useState(
    searchParams.get("customerId") || ""
  );

  const [date, setDate] = useState(formatApiDate());
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);

  const [discount, setDiscount] = useState("0");
  const [paidAmount, setPaidAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  const [savedBill, setSavedBill] = useState(null);
  const [creationAttempted, setCreationAttempted] = useState(false);
  const [confirmationAttempted, setConfirmationAttempted] =
    useState(false);

  const createRequestId = useRef(generateRequestId());
  const confirmRequestId = useRef(generateRequestId());

  const createPayloadRef = useRef(null);
  const confirmPayloadRef = useRef(null);

  const operationLock = useRef(false);
  const activeRef = useRef(true);

  useEffect(() => {
    activeRef.current = true;

    return () => {
      activeRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!shopId) {
      setLoading(false);
      return;
    }

    let active = true;

    const load = async () => {
      setLoading(true);
      setLoadError("");

      try {
        const [productData, customerData] = await Promise.all([
          getActiveProducts(shopId),
          getActiveCustomers(shopId),
        ]);

        if (!active) return;

        setProducts(productData || []);
        setCustomers(customerData || []);

        setCustomerId((previous) => {
          if (
            previous &&
            !(customerData || []).some(
              (customer) => String(customer.id) === previous
            )
          ) {
            return "";
          }

          return previous;
        });
      } catch (err) {
        if (active) {
          setLoadError(
            getErrorMessage(err, "Unable to load billing data.")
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [shopId]);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products
      .filter((product) =>
        !keyword ||
        [
          product.name,
          product.brand,
          product.barcode,
          product.categoryName,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(keyword)
        )
      )
      .slice(0, 12);
  }, [products, search]);

  const selectedCustomer = customers.find(
    (customer) => String(customer.id) === customerId
  );

  const totals = useMemo(() => {
    if (savedBill) {
      return {
        subtotal: Number(savedBill.subtotal || 0),
        discount: Number(savedBill.discount || 0),
        total: Number(savedBill.totalAmount || 0),
        purchaseCost: Number(savedBill.totalPurchaseCost || 0),
        grossProfit: Number(savedBill.grossProfit || 0),
        margin: Number(savedBill.profitMargin || 0),
      };
    }

    const subtotal = roundMoney(
      items.reduce(
        (sum, item) =>
          sum +
          roundMoney(
            Number(item.sellingPrice) * Number(item.quantity)
          ),
        0
      )
    );

    const purchaseCost = roundMoney(
      items.reduce(
        (sum, item) =>
          sum +
          roundMoney(
            Number(item.purchasePrice) * Number(item.quantity)
          ),
        0
      )
    );

    const discountValue = Number(discount) || 0;
    const total = roundMoney(
      Math.max(0, subtotal - discountValue)
    );

    const grossProfit = roundMoney(total - purchaseCost);

    return {
      subtotal,
      discount: discountValue,
      total,
      purchaseCost,
      grossProfit,
      margin:
        total > 0
          ? roundMoney((grossProfit / total) * 100)
          : 0,
    };
  }, [items, discount, savedBill]);

  const paid =
    paidAmount === ""
      ? totals.total
      : Number(paidAmount);

  const pending = roundMoney(
    Math.max(0, totals.total - (Number(paid) || 0))
  );

  const billLocked = saving || creationAttempted || Boolean(savedBill);

  const paymentLocked = saving || confirmationAttempted;

  const addProduct = (product) => {
    if (billLocked) return;

    const available = Number(product.stockQuantity || 0);

    if (available <= 0) {
      toast.error("This product is out of stock.");
      return;
    }

    const existing = items.find(
      (item) => item.productId === product.id
    );

    const quantity = existing
      ? Number(existing.quantity) + 1
      : Math.min(1, available);

    if (quantity > available) {
      toast.error("Requested quantity exceeds available stock.");
      return;
    }

    setItems((previous) =>
      existing
        ? previous.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: String(quantity) }
              : item
          )
        : [
            ...previous,
            {
              productId: product.id,
              productName: product.name,
              unit: product.unit,
              purchasePrice: product.purchasePrice,
              sellingPrice: product.sellingPrice,
              stockQuantity: available,
              quantity: String(quantity),
            },
          ]
    );

    setSearch("");
    setError("");
  };

  const updateQuantity = (productId, value) => {
    if (billLocked) return;

    setItems((previous) =>
      previous.map((item) =>
        item.productId === productId
          ? { ...item, quantity: value }
          : item
      )
    );
  };

  const changeQuantity = (item, difference) => {
    const next = Math.round(
      (Number(item.quantity || 0) + difference) * 1000
    ) / 1000;

    if (next <= 0) return;

    if (next > item.stockQuantity) {
      toast.error("Not enough stock available.");
      return;
    }

    updateQuantity(item.productId, String(next));
  };

  const removeItem = (productId) => {
    if (billLocked) return;

    setItems((previous) =>
      previous.filter((item) => item.productId !== productId)
    );
  };

  const validateBill = () => {
    if (!shopId) {
      return "Please select a shop.";
    }

    if (!date || date > formatApiDate()) {
      return "Please select a valid transaction date.";
    }

    if (items.length === 0) {
      return "Add at least one product to the bill.";
    }

    for (const item of items) {
      if (!isValidQuantity(item.quantity)) {
        return `Enter a valid quantity for ${item.productName}.`;
      }

      if (
        Number(item.quantity) <= 0 ||
        Number(item.quantity) > item.stockQuantity
      ) {
        return `Insufficient stock for ${item.productName}.`;
      }
    }

    if (
      !isValidMoney(discount) ||
      Number(discount) < 0 ||
      Number(discount) > totals.subtotal
    ) {
      return "Enter a valid discount within the subtotal.";
    }

    return "";
  };

  const validatePayment = (billTotal, billCustomerId) => {
    const amount =
      paidAmount === ""
        ? billTotal
        : Number(paidAmount);

    if (
      !isValidMoney(amount) ||
      amount < 0 ||
      amount > billTotal
    ) {
      return "Payment amount must be between zero and the bill total.";
    }

    if (amount < billTotal && !billCustomerId) {
      return "Select a registered customer for credit billing.";
    }

    if (
      amount > 0 &&
      paymentMethod === "CREDIT"
    ) {
      return "Select a valid payment method for the received amount.";
    }

    if (dueDate && dueDate < date) {
      return "Due date cannot be earlier than the transaction date.";
    }

    return "";
  };

  const persistDraft = async () => {
    if (savedBill) return savedBill;

    if (!createPayloadRef.current) {
      const validationError = validateBill();

      if (validationError) {
        throw new Error(validationError);
      }

      createPayloadRef.current = {
        requestId: createRequestId.current,
        customerId: customerId ? Number(customerId) : null,
        transactionDate: date,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
        })),
        discount: Number(discount),
        voiceGenerated: false,
        notes: notes.trim() || null,
      };
    }

    setCreationAttempted(true);

    const bill = await createBill(
      shopId,
      createPayloadRef.current
    );

    if (activeRef.current) {
      setSavedBill(bill);
    }

    return bill;
  };

  const saveDraft = async () => {
    if (operationLock.current) return;

    operationLock.current = true;
    setSaving(true);
    setError("");

    try {
      const bill = await persistDraft();

      if (activeRef.current) {
        toast.success("Draft bill saved successfully.");
        navigate(getBillDetailsRoute(bill.id));
      }
    } catch (err) {
      if (activeRef.current) {
        setError(
          getErrorMessage(err, "Unable to save draft bill.")
        );
      }
    } finally {
      operationLock.current = false;

      if (activeRef.current) setSaving(false);
    }
  };

  const completeBill = async () => {
    if (operationLock.current) return;

    if (!createPayloadRef.current && !savedBill) {
      const validationError = validateBill();

      if (validationError) {
        setError(validationError);
        return;
      }
    }

    if (!confirmPayloadRef.current) {
      const paymentError = validatePayment(
        totals.total,
        customerId
      );

      if (paymentError) {
        setError(paymentError);
        return;
      }
    }

    if (
      !window.confirm(
        "Confirm this bill? Stock and financial records will be updated."
      )
    ) {
      return;
    }

    operationLock.current = true;
    setSaving(true);
    setError("");

    try {
      const bill = await persistDraft();

      const actualTotal = Number(bill.totalAmount || 0);

      if (!confirmPayloadRef.current) {
        if (actualTotal !== totals.total) {
          throw new Error(
            "The backend recalculated the bill total. Review the updated amount and confirm again."
          );
        }

        const paymentError = validatePayment(
          actualTotal,
          bill.customerId
        );

        if (paymentError) {
          throw new Error(paymentError);
        }

        const amount =
          paidAmount === ""
            ? actualTotal
            : Number(paidAmount);

        confirmPayloadRef.current = {
          requestId: confirmRequestId.current,
          transactionId: bill.id,
          paidAmount: amount,
          paymentMethod:
            amount === 0 ? "CREDIT" : paymentMethod,
          dueDate:
            amount < actualTotal && dueDate
              ? dueDate
              : null,
          notes: notes.trim() || null,
        };
      }

      setConfirmationAttempted(true);

      const confirmedBill = await confirmBill(
        shopId,
        confirmPayloadRef.current
      );

      if (activeRef.current) {
        toast.success("Bill confirmed successfully.");

        navigate(
          getBillDetailsRoute(confirmedBill.id),
          { replace: true }
        );
      }
    } catch (err) {
      if (activeRef.current) {
        setError(
          getErrorMessage(err, "Unable to confirm bill.")
        );
      }
    } finally {
      operationLock.current = false;

      if (activeRef.current) setSaving(false);
    }
  };

  const goBack = () => {
    if (saving) return;

    if (
      items.length > 0 &&
      !savedBill &&
      !window.confirm(
        "Leave this bill? Unsaved changes may be lost."
      )
    ) {
      return;
    }

    navigate(ROUTES.BILLING);
  };

  return (
    <div className="kv-billing-page">
      <PageHeader
        eyebrow="NEW TRANSACTION"
        title="Create bill"
        description="Add products, collect payments and manage customer credit."
        actions={
          <button
            className="kv-bill-button kv-bill-button--secondary"
            onClick={goBack}
            disabled={saving}
          >
            <ArrowLeft size={17} />
            Back to transactions
          </button>
        }
      />

      {!shopId ? (
        <div className="kv-bill-panel kv-bill-empty">
          <ShoppingBasket size={38} />
          <h3>No shop selected</h3>
        </div>
      ) : loading ? (
        <div className="kv-bill-panel kv-bill-empty">
          <LoaderCircle
            size={36}
            className="kv-bill-spin"
          />
          <h3>Preparing billing workspace...</h3>
        </div>
      ) : loadError ? (
        <div className="kv-bill-panel kv-bill-empty">
          <TriangleAlert size={36} />
          <h3>Unable to load billing workspace</h3>
          <p>{loadError}</p>

          <button
            className="kv-bill-button"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {error && (
            <div className="kv-bill-error" role="alert">
              <TriangleAlert size={19} />
              <span>{error}</span>
            </div>
          )}

          {creationAttempted && !savedBill && (
            <div className="kv-bill-notice">
              A draft creation request has been submitted.
              Retry saving with the same request to avoid
              duplicate bills. Check transaction history
              before starting a different bill.
            </div>
          )}

          {savedBill && (
            <div className="kv-bill-notice">
              Draft {savedBill.invoiceNumber} is saved.
              Product details are locked in this workspace.

              <button
                className="kv-bill-link"
                disabled={saving}
                onClick={() =>
                  navigate(getBillDetailsRoute(savedBill.id))
                }
              >
                Open saved bill
              </button>
            </div>
          )}

          <div className="kv-bill-workspace">
            <div className="kv-bill-main">
              <section className="kv-bill-panel">
                <div className="kv-bill-panel-header">
                  <div>
                    <h2>Customer information</h2>
                    <p>Select a customer and transaction date.</p>
                  </div>

                  <UserRound size={22} />
                </div>

                <div className="kv-bill-form-grid">
                  <label className="kv-bill-field">
                    Customer

                    <select
                      value={customerId}
                      disabled={billLocked}
                      onChange={(event) =>
                        setCustomerId(event.target.value)
                      }
                    >
                      <option value="">
                        Walk-in customer
                      </option>

                      {customers.map((customer) => (
                        <option
                          key={customer.id}
                          value={customer.id}
                        >
                          {customer.name}
                          {customer.phoneNumber
                            ? ` — ${customer.phoneNumber}`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="kv-bill-field">
                    Transaction date

                    <input
                      type="date"
                      value={date}
                      max={formatApiDate()}
                      disabled={billLocked}
                      onChange={(event) =>
                        setDate(event.target.value)
                      }
                    />
                  </label>
                </div>

                {selectedCustomer && (
                  <div className="kv-bill-notice">
                    Existing customer credit:{" "}
                    <strong>
                      {formatCurrency(
                        selectedCustomer.pendingBalance
                      )}
                    </strong>
                  </div>
                )}
              </section>

              <section className="kv-bill-panel">
                <div className="kv-bill-panel-header">
                  <div>
                    <h2>Add products</h2>
                    <p>Search products from your inventory.</p>
                  </div>

                  <button
                    className="kv-bill-button kv-bill-button--dark"
                    disabled={saving}
                    onClick={() => {
                      if (
                        items.length > 0 &&
                        !savedBill &&
                        !window.confirm(
                          "Open voice assistant? Unsaved bill items will not be transferred."
                        )
                      ) {
                        return;
                      }

                      navigate(
                        savedBill
                          ? `${ROUTES.VOICE_ASSISTANT}?transactionId=${savedBill.id}`
                          : ROUTES.VOICE_ASSISTANT
                      );
                    }}
                  >
                    <Mic size={18} />
                    Voice assistant
                  </button>
                </div>

                <div className="kv-bill-search">
                  <Search size={18} />

                  <input
                    value={search}
                    disabled={billLocked}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search product, brand or barcode..."
                    aria-label="Search products"
                  />
                </div>

                {!billLocked && (
                  <div className="kv-bill-product-list">
                    {filteredProducts.length === 0 ? (
                      <p className="text-muted">
                        No matching products found.
                      </p>
                    ) : (
                      filteredProducts.map((product) => (
                        <button
                          type="button"
                          key={product.id}
                          className="kv-bill-product"
                          disabled={
                            Number(product.stockQuantity) <= 0
                          }
                          onClick={() => addProduct(product)}
                        >
                          <div>
                            <strong>{product.name}</strong>

                            <small>
                              Stock:{" "}
                              {formatQuantity(
                                product.stockQuantity,
                                product.unit
                              )}
                            </small>
                          </div>

                          <div className="kv-bill-product-price">
                            <strong>
                              {formatCurrency(product.sellingPrice)}
                            </strong>

                            <Plus size={17} />
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </section>

              <section className="kv-bill-panel">
                <div className="kv-bill-panel-header">
                  <div>
                    <h2>Bill items</h2>

                    <p>
                      {savedBill?.items?.length ?? items.length}{" "}
                      product lines
                    </p>
                  </div>

                  <ShoppingBasket size={22} />
                </div>

                {(savedBill?.items || items).length === 0 ? (
                  <div className="kv-bill-empty">
                    <ShoppingBasket size={38} />
                    <h3>Your bill is empty</h3>
                    <p>Add products to start billing.</p>
                  </div>
                ) : (
                  <div className="kv-bill-table-wrapper">
                    <table className="kv-bill-table kv-bill-items-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Unit price</th>
                          <th>Total</th>
                          <th>Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {(savedBill?.items || items).map((item) => (
                          <tr key={item.productId}>
                            <td>
                              <strong>{item.productName}</strong>

                              <small className="kv-bill-unit">
                                {formatEnumLabel(item.unit)}
                              </small>
                            </td>

                            <td>
                              <div className="kv-bill-quantity">
                                <button
                                  disabled={billLocked}
                                  onClick={() =>
                                    changeQuantity(item, -1)
                                  }
                                  aria-label="Decrease quantity"
                                >
                                  <Minus size={15} />
                                </button>

                                <input
                                  type="number"
                                  min="0.001"
                                  step="0.001"
                                  max={item.stockQuantity}
                                  value={item.quantity}
                                  disabled={billLocked}
                                  aria-label={`Quantity of ${item.productName}`}
                                  onChange={(event) =>
                                    updateQuantity(
                                      item.productId,
                                      event.target.value
                                    )
                                  }
                                />

                                <button
                                  disabled={billLocked}
                                  onClick={() =>
                                    changeQuantity(item, 1)
                                  }
                                  aria-label="Increase quantity"
                                >
                                  <Plus size={15} />
                                </button>
                              </div>
                            </td>

                            <td>
                              {formatCurrency(item.sellingPrice)}
                            </td>

                            <td>
                              <strong>
                                {formatCurrency(
                                  item.totalAmount ??
                                    roundMoney(
                                      Number(item.quantity) *
                                      Number(item.sellingPrice)
                                    )
                                )}
                              </strong>
                            </td>

                            <td>
                              <button
                                className="kv-bill-icon kv-bill-icon--danger"
                                disabled={billLocked}
                                onClick={() =>
                                  removeItem(item.productId)
                                }
                                aria-label={`Remove ${item.productName}`}
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <label className="kv-bill-field">
                  Bill notes

                  <textarea
                    value={notes}
                    maxLength={255}
                    rows={3}
                    disabled={billLocked}
                    onChange={(event) =>
                      setNotes(event.target.value)
                    }
                    placeholder="Add optional transaction notes..."
                  />
                </label>
              </section>
            </div>

            <aside className="kv-bill-summary">
              <div className="kv-bill-summary-header">
                <h2>Bill summary</h2>
                <p>Review your transaction details.</p>
              </div>

              <div className="kv-bill-summary-line">
                <span>Subtotal</span>
                <strong>{formatCurrency(totals.subtotal)}</strong>
              </div>

              <label className="kv-bill-field">
                Discount (₹)

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  max={totals.subtotal}
                  value={discount}
                  disabled={billLocked}
                  onChange={(event) =>
                    setDiscount(event.target.value)
                  }
                />
              </label>

              <div className="kv-bill-summary-line">
                <span>Purchase cost</span>
                <strong>
                  {formatCurrency(totals.purchaseCost)}
                </strong>
              </div>

              <div className="kv-bill-summary-line">
                <span>Gross profit</span>

                <strong
                  className={
                    totals.grossProfit >= 0
                      ? "kv-bill-profit"
                      : "kv-bill-loss"
                  }
                >
                  {formatCurrency(totals.grossProfit)}
                </strong>
              </div>

              <div className="kv-bill-summary-line">
                <span>Profit margin</span>

                <strong>
                  {formatPercentage(totals.margin)}
                </strong>
              </div>

              <div className="kv-bill-grand-total">
                <span>Grand total</span>

                <strong>
                  {formatCurrency(totals.total)}
                </strong>
              </div>

              <div className="kv-bill-payment-box">
                <h3>Payment information</h3>

                <label className="kv-bill-field">
                  Amount received (₹)

                  <input
                    type="number"
                    min="0"
                    max={totals.total}
                    step="0.01"
                    value={
                      paidAmount === ""
                        ? totals.total
                        : paidAmount
                    }
                    disabled={paymentLocked}
                    onChange={(event) =>
                      setPaidAmount(event.target.value)
                    }
                  />
                </label>

                <div className="kv-bill-payment-shortcuts">
                  <button
                    disabled={paymentLocked}
                    onClick={() => setPaidAmount("")}
                  >
                    Full payment
                  </button>

                  <button
                    disabled={paymentLocked}
                    onClick={() => setPaidAmount("0")}
                  >
                    Full credit
                  </button>
                </div>

                <label className="kv-bill-field">
                  Payment method

                  <select
                    value={paid === 0 ? "CREDIT" : paymentMethod}
                    disabled={paymentLocked || paid === 0}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="CARD">Card</option>
                    <option value="BANK_TRANSFER">
                      Bank transfer
                    </option>
                    {paid === 0 && (
                      <option value="CREDIT">Credit</option>
                    )}
                  </select>
                </label>

                <div className="kv-bill-summary-line">
                  <span>Pending credit</span>

                  <strong className="kv-bill-profit">
                    {formatCurrency(pending)}
                  </strong>
                </div>

                {pending > 0 && (
                  <>
                    {!customerId && (
                      <small className="kv-bill-loss">
                        Select a registered customer to allow credit.
                      </small>
                    )}

                    <label className="kv-bill-field">
                      Payment due date (optional)

                      <input
                        type="date"
                        min={date}
                        value={dueDate}
                        disabled={paymentLocked}
                        onChange={(event) =>
                          setDueDate(event.target.value)
                        }
                      />
                    </label>
                  </>
                )}
              </div>

              <button
                className="kv-bill-button kv-bill-button--full"
                disabled={
                  saving ||
                  (!savedBill && items.length === 0)
                }
                onClick={completeBill}
              >
                {saving ? (
                  <LoaderCircle
                    size={19}
                    className="kv-bill-spin"
                  />
                ) : (
                  <CheckCircle2 size={19} />
                )}

                {confirmationAttempted
                  ? "Retry confirmation"
                  : "Confirm bill"}
              </button>

              <button
                className="kv-bill-button kv-bill-button--outline-light kv-bill-button--full"
                disabled={
                  saving ||
                  confirmationAttempted ||
                  (!savedBill && items.length === 0)
                }
                onClick={saveDraft}
              >
                <Save size={18} />
                Save draft
              </button>

              <p className="kv-bill-summary-note">
                Inventory and financial records are updated
                only after successful bill confirmation.
              </p>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}