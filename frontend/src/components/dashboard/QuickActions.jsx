import { useNavigate } from "react-router-dom";

import {
  ReceiptText,
  PackagePlus,
  UserRoundPlus,
  Wallet,
  ArrowUpRight,
} from "lucide-react";

import { ROUTES } from "../../constants/routes";

const ACTIONS = [
  {
    label: "Create bill",
    description: "Start a customer transaction",
    icon: ReceiptText,
    path: ROUTES.CREATE_BILL,
  },
  {
    label: "Add product",
    description: "Register a new product",
    icon: PackagePlus,
    path: `${ROUTES.PRODUCTS}?action=create`,
  },
  {
    label: "Add customer",
    description: "Register a customer",
    icon: UserRoundPlus,
    path: `${ROUTES.CUSTOMERS}?action=create`,
  },
  {
    label: "Add expense",
    description: "Record a business expense",
    icon: Wallet,
    path: `${ROUTES.EXPENSES}?action=create`,
  },
];

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <section className="kv-dashboard-panel">
      <div className="kv-dashboard-panel__header">
        <div>
          <h2>Quick actions</h2>

          <p>Manage your daily business operations.</p>
        </div>
      </div>

      <div className="kv-quick-actions">
        {ACTIONS.map(
          ({ label, description, icon: Icon, path }) => (
            <button
              key={label}
              type="button"
              className="kv-quick-action"
              onClick={() => navigate(path)}
            >
              <div className="kv-quick-action__top">
                <div className="kv-quick-action__icon">
                  <Icon size={22} strokeWidth={1.7} />
                </div>

                <ArrowUpRight
                  size={15}
                  className="kv-quick-action__arrow"
                />
              </div>

              <strong>{label}</strong>

              <span>{description}</span>
            </button>
          )
        )}
      </div>
    </section>
  );
}