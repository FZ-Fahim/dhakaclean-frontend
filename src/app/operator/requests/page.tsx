"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequestStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { CollectionRequest } from "@/types";

export default function OperatorRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        status,
        page: String(page),
        limit: "10",
      });
      const res = await apiFetch<CollectionRequest[]>(
        `/api/operator/requests?${params.toString()}`
      );
      if (res.data) setRequests(res.data);
      if (res.pagination) setTotalPages(res.pagination.totalPages || 1);
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  return (
    <DashboardShell role="operator" title="My Assigned Requests">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search request #, customer, or area..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">All Assigned</option>
            <option value="APPROVED">Approved (Needs Schedule)</option>
            <option value="SCHEDULED">Scheduled (Ready for Pickup)</option>
            <option value="AWAITING_PAYMENT">Awaiting Payment</option>
            <option value="PAID">Paid (Ready for Recycling)</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-6">
              <TableSkeleton rows={5} />
            </div>
          ) : requests.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No assigned requests found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">Request #</th>
                    <th className="px-4 py-3.5">Customer &amp; Address</th>
                    <th className="px-4 py-3.5">Preferred Date</th>
                    <th className="px-4 py-3.5">Est. Weight</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.map((r) => {
                    const estTotal = r.items.reduce(
                      (s, i) => s + i.estimatedWeight,
                      0
                    );
                    return (
                      <tr key={r._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-bold text-slate-900">
                          {r.requestNumber}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-slate-800">{r.customerName}</p>
                          <p className="text-xs text-slate-400">
                            {r.pickupAddress}, {r.areaName}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {new Date(r.preferredDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3.5 font-medium">{estTotal} kg</td>
                        <td className="px-4 py-3.5">
                          <RequestStatusBadge status={r.status} />
                        </td>
                        <td className="px-4 py-3.5">
                          <PaymentStatusBadge status={r.paymentStatus} />
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Link
                            href={`/operator/requests/${r._id}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Manage
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold disabled:opacity-40 bg-white"
            >
              Prev
            </button>
            <span className="text-xs text-slate-600">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold disabled:opacity-40 bg-white"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
