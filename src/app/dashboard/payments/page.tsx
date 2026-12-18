"use client";

import { useEffect, useState } from "react";
import { Eye, X } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PaymentStatusBadge } from "@/components/ui/StatusBadge";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import { PaymentTransaction } from "@/types";

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PaymentTransaction | null>(null);

  useEffect(() => {
    apiFetch<PaymentTransaction[]>("/api/customer/payments")
      .then((res) => {
        if (res.data) setPayments(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="customer" title="Payment History">
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-6">
            <TableSkeleton rows={5} />
          </div>
        ) : payments.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No payment transactions found yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Request #</th>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {p.requestNumber}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      {p.transactionId}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-emerald-700">
                      {formatBDT(p.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{p.paymentMethod}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <PaymentStatusBadge
                        status={p.status === "CANCELLED" ? "FAILED" : p.status}
                      />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">Transaction Details</h3>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <p>
                <strong>Request #:</strong> {selected.requestNumber}
              </p>
              <p>
                <strong>Transaction ID:</strong>{" "}
                <span className="font-mono text-xs">{selected.transactionId}</span>
              </p>
              <p>
                <strong>Amount:</strong> {formatBDT(selected.amount)} ({selected.currency})
              </p>
              <p>
                <strong>Method:</strong> {selected.paymentMethod}
              </p>
              <p>
                <strong>Status:</strong> {selected.status}
              </p>
              {selected.bankTranId && (
                <p>
                  <strong>Bank Tran ID:</strong> {selected.bankTranId}
                </p>
              )}
              {selected.verifiedAt && (
                <p>
                  <strong>Verified At:</strong>{" "}
                  {new Date(selected.verifiedAt).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
