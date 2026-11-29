import {
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  Wallet,
  Receipt,
  Percent,
  Users,
  ReceiptText,
  CreditCard,
  Clock,
  BookOpen,
} from "lucide-react";

import {
  formatCurrency,
  formatNumber,
  formatPercentage,
} from "../../utils/formatters";

export default function ReportSummary({
  report,
  loading = false,
}) {
  const money = (value) =>
    loading || !report
      ? "—"
      : formatCurrency(value);

  const number = (value) =>
    loading || !report
      ? "—"
      : formatNumber(value);

  const percentage = (value) =>
    loading || !report
      ? "—"
      : formatPercentage(value);

  const cards = [
    {
      title: "Total sales",
      value: money(report?.totalSales),
      icon: IndianRupee,
      description: "Confirmed sales revenue",
      primary: true,
    },
    {
      title: "Purchase cost",
      value: money(report?.totalPurchaseCost),
      icon: ShoppingBag,
      description: "Cost of goods sold",
    },
    {
      title: "Gross profit",
      value: money(report?.grossProfit),
      icon: TrendingUp,
      description: "Sales minus product cost",
      negative: Number(report?.grossProfit) < 0,
    },
    {
      title: "Net operating profit",
      value: money(report?.netProfit),
      icon: Wallet,
      description: "Gross profit minus expenses",
      negative: Number(report?.netProfit) < 0,
    },
    {
      title: "Operating expenses",
      value: money(report?.totalExpenses),
      icon: Receipt,
      description: "Recorded business expenses",
    },
    {
      title: "Gross profit margin",
      value: percentage(report?.grossProfitMargin),
      icon: Percent,
      description: "Gross profit as a share of sales",
      negative:
        Number(report?.grossProfitMargin) < 0,
    },
    {
      title: "Net profit margin",
      value: percentage(report?.netProfitMargin),
      icon: Percent,
      description: "Net profit as a share of sales",
      negative:
        Number(report?.netProfitMargin) < 0,
    },
    {
      title: "Transactions",
      value: number(report?.totalTransactions),
      icon: ReceiptText,
      description: "Confirmed bills in this period",
    },
    {
      title: "Customers served",
      value: number(report?.totalCustomersServed),
      icon: Users,
      description: "Customers served in this period",
    },
    {
      title: "Payments collected",
      value: money(report?.totalPaymentsCollected),
      icon: CreditCard,
      description: "Payments received in this period",
    },
    {
      title: "Pending payments",
      value: money(report?.pendingPayments),
      icon: Clock,
      description: "Outstanding amount on period bills",
    },
    {
      title: "Total outstanding credit",
      value: money(report?.totalOutstandingBalance),
      icon: BookOpen,
      description: "Current overall Khata balance",
    },
  ];

  return (
    <div className="kv-report-summary-grid">
      {cards.map(
        ({
          title,
          value,
          icon: Icon,
          description,
          primary,
          negative,
        }) => (
          <article
            key={title}
            className={`kv-report-stat ${
              primary
                ? "kv-report-stat--primary"
                : ""
            }`}
          >
            <div className="kv-report-stat-heading">
              <span>{title}</span>
              <Icon size={21} />
            </div>

            <strong
              className={
                negative
                  ? "kv-report-negative"
                  : ""
              }
            >
              {value}
            </strong>

            <small>{description}</small>
          </article>
        )
      )}
    </div>
  );
}