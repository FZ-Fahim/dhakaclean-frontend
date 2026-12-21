"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, UserCheck, XCircle, Eye, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequestStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import { CollectionRequest } from "@/types";

interface OperatorOption {
  _id: string;
  name: string;
  area: string;
  isActive: boolean;
}

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [operators, setOperators] = useState<OperatorOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [detailReq, setDetailReq] = useState<CollectionRequest | null>(null);
  const [assignReq, setAssignReq] = useState<CollectionRequest | null>(null);
  const [selectedOperatorId, setSelectedOperatorId] = useState("");
  const [rejectReq, setRejectReq] = useState<CollectionRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        status,
        paymentStatus,
        sort,
        page: String(page),
        limit: "10",
      });
      const res = await apiFetch<CollectionRequest[]>(
        `/api/admin/requests?${params.toString()}`
      );
      if (res.data) setRequests(res.data);
      if (res.pagination) setTotalPages(res.pagination.totalPages || 1);
    } catch {
      toast.error("Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, sort, page]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    apiFetch<OperatorOption[]>("/api/admin/operators")
      .then((res) => {
        if (res.data) {
          const activeOps = res.data.filter((o) => o.isActive);
          setOperators(activeOps);
          if (activeOps.length > 0) setSelectedOperatorId(activeOps[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  const handleApproveAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignReq || !selectedOperatorId) return;
    setSubmitting(true);
    try {
      await apiFetch(`/api/admin/requests/${assignReq._id}/approve`, {
        method: "PATCH",
        body: JSON.stringify({ operatorId: selectedOperatorId }),
      });
      toast.success("Request approved & operator assigned!");
      setAssignReq(null);
      loadRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to assign operator");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectReq || !rejectionReason.trim()) return;
    setSubmitting(true);
    try {
      await apiFetch(`/api/admin/requests/${rejectReq._id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ rejectionReason }),
      });
      toast.success("Request rejected");
      setRejectReq(null);
      setRejectionReason("");
      loadRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reject request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell role="admin" title="Manage Collection Requests">
      <div className="space-y-5">
        {/* Search & Filters */}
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
              placeholder="Search request #, customer, or Dhaka area..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="ALL">All Statuses</option>
            <option value="REQUESTED">Requested</option>
            <option value="APPROVED">Approved</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COLLECTED">Collected</option>
            <option value="AWAITING_PAYMENT">Awaiting Payment</option>
            <option value="PAID">Paid</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="ALL">All Payments</option>
            <option value="UNPAID">Unpaid</option>
            <option value="PENDING">Pending</option>
            <option value="PAID">Paid</option>
            <option value="FAILED">Failed</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {/* Requests Table */}
        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-6">
              <TableSkeleton rows={6} />
            </div>
          ) : requests.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No collection requests found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">Request #</th>
                    <th className="px-4 py-3.5">Customer &amp; Area</th>
                    <th className="px-4 py-3.5">Operator</th>
                    <th className="px-4 py-3.5">Fee</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.map((r) => {
                    const editable = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(
                      r.status
                    );
                    return (
                      <tr key={r._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-bold text-slate-900">
                          {r.requestNumber}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-slate-800">{r.customerName}</p>
                          <p className="text-xs text-slate-400">{r.areaName}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-700">
                          {r.operatorName || (
                            <span className="text-amber-600 font-semibold">Unassigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {r.finalFee > 0 ? formatBDT(r.finalFee) : formatBDT(r.estimatedFee)}
                        </td>
                        <td className="px-4 py-3.5">
                          <RequestStatusBadge status={r.status} />
                        </td>
                        <td className="px-4 py-3.5">
                          <PaymentStatusBadge status={r.paymentStatus} />
                        </td>
                        <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailReq(r)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          {editable && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setAssignReq(r);
                                  if (r.operatorId) setSelectedOperatorId(r.operatorId);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                {r.operatorId ? "Reassign" : "Approve & Assign"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setRejectReq(r)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            </>
                          )}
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
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 bg-white transition"
            >
              Prev
            </button>
            <span className="text-xs font-medium text-slate-600">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 bg-white transition"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Approve & Assign Modal */}
      {assignReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">
                Assign Operator — {assignReq.requestNumber}
              </h3>
              <button
                type="button"
                onClick={() => setAssignReq(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleApproveAssign} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Active Dhaka Operator
                </label>
                <select
                  required
                  value={selectedOperatorId}
                  onChange={(e) => setSelectedOperatorId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 bg-white"
                >
                  {operators.length === 0 ? (
                    <option value="">No active operators available</option>
                  ) : (
                    operators.map((op) => (
                      <option key={op._id} value={op._id}>
                        {op.name} ({op.area || "Dhaka"})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignReq(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !selectedOperatorId}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-60 transition"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">
                Reject Request — {rejectReq.requestNumber}
              </h3>
              <button
                type="button"
                onClick={() => setRejectReq(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleReject} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Rejection Reason
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explain why this pickup request cannot be fulfilled..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 bg-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectReq(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold disabled:opacity-60 transition"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Reject Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {detailReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">{detailReq.requestNumber}</h3>
              <button
                type="button"
                onClick={() => setDetailReq(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="text-sm text-slate-700 space-y-2">
              <p>
                <strong className="font-semibold text-slate-900">Customer:</strong>{" "}
                {detailReq.customerName} ({detailReq.customerPhone})
              </p>
              <p>
                <strong className="font-semibold text-slate-900">Address:</strong>{" "}
                {detailReq.pickupAddress}, {detailReq.areaName}
              </p>
              <p>
                <strong className="font-semibold text-slate-900">Preferred:</strong>{" "}
                {new Date(detailReq.preferredDate).toLocaleDateString()} •{" "}
                {detailReq.preferredTimeSlot}
              </p>
            </div>
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Items
              </p>
              {detailReq.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-800"
                >
                  <span className="font-medium text-slate-900">{item.categoryName}</span>
                  <span className="text-slate-600">
                    Est: <strong className="text-slate-900">{item.estimatedWeight} kg</strong>
                    {item.actualWeight > 0 ? ` | Actual: ${item.actualWeight} kg` : ""}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
