"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  Loader2,
  MapPin,
  Recycle,
  UserCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequestStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import { CollectionRequest } from "@/types";

export default function CustomerRequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<CollectionRequest>(`/api/customer/requests/${id}`);
      if (res.data) setRequest(res.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load request");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to cancel this pickup request?")) return;
    setCancelling(true);
    try {
      await apiFetch(`/api/customer/requests/${id}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({ reason: "Cancelled by customer" }),
      });
      toast.success("Request cancelled");
      loadDetail();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel");
    } finally {
      setCancelling(false);
    }
  };

  const handlePayNow = async () => {
    setPaying(true);
    try {
      const res = await apiFetch<{ gatewayUrl: string }>("/api/payments/init", {
        method: "POST",
        body: JSON.stringify({ requestId: id }),
      });
      if (res.data?.gatewayUrl) {
        window.location.href = res.data.gatewayUrl;
      } else {
        throw new Error("Payment session URL not received");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not initiate payment");
      setPaying(false);
    }
  };

  const canCancel =
    request && ["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status);
  const canPay =
    request &&
    request.status === "AWAITING_PAYMENT" &&
    request.paymentStatus !== "PAID";

  return (
    <DashboardShell role="customer" title="Request Details">
      <div className="max-w-4xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => router.push("/dashboard/requests")}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Requests
        </button>

        {loading ? (
          <Skeleton className="h-72 w-full" />
        ) : !request ? (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500 border border-slate-200">
            Request not found.
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header Card */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {request.requestNumber}
                  </h2>
                  <RequestStatusBadge status={request.status} />
                  <PaymentStatusBadge status={request.paymentStatus} />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Submitted on {new Date(request.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {canPay && (
                  <button
                    type="button"
                    disabled={paying}
                    onClick={handlePayNow}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-sm font-bold shadow-sm disabled:opacity-60"
                  >
                    {paying ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4" />
                    )}
                    Pay Now ({formatBDT(request.finalFee)})
                  </button>
                )}
                {canCancel && (
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={handleCancel}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-4 py-2 text-sm font-semibold"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel Request
                  </button>
                )}
              </div>
            </div>

            {/* Pickup & Operator Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5 text-sm">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  Pickup Details
                </h3>
                <p className="text-slate-700">
                  <strong>Area:</strong> {request.areaName} ({request.city})
                </p>
                <p className="text-slate-700">
                  <strong>Address:</strong> {request.pickupAddress}
                </p>
                <p className="text-slate-700 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>
                    {request.confirmedDate
                      ? `Confirmed: ${new Date(
                          request.confirmedDate
                        ).toLocaleDateString()} (${request.confirmedTimeSlot})`
                      : `Preferred: ${new Date(
                          request.preferredDate
                        ).toLocaleDateString()} (${request.preferredTimeSlot})`}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2.5 text-sm">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-600" />
                  Operator &amp; Fees
                </h3>
                <p className="text-slate-700">
                  <strong>Assigned Operator:</strong>{" "}
                  {request.operatorName || "Pending Admin Assignment"}
                </p>
                {request.operatorPhone && (
                  <p className="text-slate-700">
                    <strong>Operator Phone:</strong> {request.operatorPhone}
                  </p>
                )}
                <p className="text-slate-700">
                  <strong>Estimated Fee:</strong> {formatBDT(request.estimatedFee)}
                </p>
                <p className="text-slate-900 font-bold">
                  <strong>Final Verified Fee:</strong>{" "}
                  {request.finalFee > 0
                    ? formatBDT(request.finalFee)
                    : "Pending weighing"}
                </p>
              </div>
            </div>

            {/* Waste Categories & Recycling Breakdown */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Recycle className="h-4 w-4 text-emerald-600" />
                Waste Categories &amp; Recycling Summary
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Category</th>
                      <th className="px-4 py-2.5">Rate</th>
                      <th className="px-4 py-2.5">Est. Weight</th>
                      <th className="px-4 py-2.5">Actual Weight</th>
                      <th className="px-4 py-2.5">Recyclable / Non-Rec.</th>
                      <th className="px-4 py-2.5">Processing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {request.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {item.categoryName}
                        </td>
                        <td className="px-4 py-3">৳{item.unitPrice}/kg</td>
                        <td className="px-4 py-3">{item.estimatedWeight} kg</td>
                        <td className="px-4 py-3 font-semibold">
                          {item.actualWeight > 0 ? `${item.actualWeight} kg` : "—"}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {item.processingStatus === "PROCESSED"
                            ? `${item.recyclableWeight} kg / ${item.nonRecyclableWeight} kg`
                            : "Pending"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              item.processingStatus === "PROCESSED"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {item.processingStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {request.collectionNotes && (
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
                  <strong>Operator Collection Notes:</strong> {request.collectionNotes}
                </p>
              )}
              {request.rejectionReason && (
                <p className="text-xs text-rose-700 bg-rose-50 p-3 rounded-xl">
                  <strong>Rejection Reason:</strong> {request.rejectionReason}
                </p>
              )}
            </div>

            {/* Status Timeline */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6">
              <h3 className="font-bold text-slate-900 mb-4">Status Timeline</h3>
              <ol className="space-y-4 border-l-2 border-emerald-200 ml-2 pl-5">
                {request.statusHistory.map((h, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-emerald-600 ring-4 ring-white" />
                    <p className="text-sm font-bold text-slate-900">
                      {h.status.replaceAll("_", " ")}
                    </p>
                    <p className="text-xs text-slate-600">{h.note}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(h.timestamp).toLocaleString()} • By {h.updatedBy}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
