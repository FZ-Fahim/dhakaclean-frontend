import { PaymentStatus, RequestStatus } from "@/types";

const REQUEST_COLORS: Record<RequestStatus, string> = {
  REQUESTED: "bg-amber-50 text-amber-700 border-amber-200",
  APPROVED: "bg-sky-50 text-sky-700 border-sky-200",
  REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
  SCHEDULED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  COLLECTED: "bg-purple-50 text-purple-700 border-purple-200",
  AWAITING_PAYMENT: "bg-orange-50 text-orange-700 border-orange-200",
  PAID: "bg-teal-50 text-teal-700 border-teal-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
};

const PAYMENT_COLORS: Record<PaymentStatus, string> = {
  UNPAID: "bg-slate-100 text-slate-600 border-slate-200",
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
  FAILED: "bg-rose-50 text-rose-700 border-rose-200",
};

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
        REQUEST_COLORS[status] || "bg-slate-100 text-slate-700"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
        PAYMENT_COLORS[status] || "bg-slate-100 text-slate-700"
      }`}
    >
      {status}
    </span>
  );
}
