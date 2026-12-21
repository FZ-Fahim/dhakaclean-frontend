"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CalendarCheck, Loader2, Scale } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequestStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import { CollectionRequest } from "@/types";

const TIME_SLOTS = [
  "09:00 AM - 12:00 PM",
  "12:00 PM - 03:00 PM",
  "03:00 PM - 06:00 PM",
  "06:00 PM - 08:00 PM",
];

export default function OperatorRequestManagePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [confirmedDate, setConfirmedDate] = useState("");
  const [confirmedTimeSlot, setConfirmedTimeSlot] = useState(TIME_SLOTS[0]);
  const [actualWeights, setActualWeights] = useState<number[]>([]);
  const [proofImage, setProofImage] = useState("");
  const [collectionNotes, setCollectionNotes] = useState("");

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<CollectionRequest>(`/api/operator/requests/${id}`);
      if (res.data) {
        setRequest(res.data);
        setConfirmedDate(
          (res.data.confirmedDate || res.data.preferredDate).split("T")[0]
        );
        setConfirmedTimeSlot(
          res.data.confirmedTimeSlot || res.data.preferredTimeSlot || TIME_SLOTS[0]
        );
        setActualWeights(
          res.data.items.map((i) =>
            i.actualWeight > 0 ? i.actualWeight : i.estimatedWeight
          )
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load request");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch(`/api/operator/requests/${id}/schedule`, {
        method: "PATCH",
        body: JSON.stringify({ confirmedDate, confirmedTimeSlot }),
      });
      toast.success("Pickup schedule confirmed!");
      loadDetail();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to schedule");
    } finally {
      setSaving(false);
    }
  };

  const handleRecordCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;
    setSaving(true);
    try {
      await apiFetch(`/api/operator/requests/${id}/collect`, {
        method: "PATCH",
        body: JSON.stringify({
          items: request.items.map((item, idx) => ({
            categoryId: item.categoryId,
            actualWeight: Number(actualWeights[idx]),
          })),
          collectionProofImage: proofImage,
          collectionNotes,
        }),
      });
      toast.success("Collection recorded & final fee calculated!");
      loadDetail();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to record collection");
    } finally {
      setSaving(false);
    }
  };

  const rawPreviewFee = request
    ? request.items.reduce(
        (sum, item, idx) => sum + (actualWeights[idx] || 0) * item.unitPrice,
        0
      )
    : 0;
  const MIN_COLLECTION_FEE_BDT = 75;
  const previewFinalFee =
    rawPreviewFee > 0 ? Math.max(rawPreviewFee, MIN_COLLECTION_FEE_BDT) : 0;

  return (
    <DashboardShell role="operator" title="Manage Pickup & Collection">
      <div className="max-w-4xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => router.push("/operator/requests")}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Assigned Requests
        </button>

        {loading ? (
          <Skeleton className="h-72 w-full" />
        ) : !request ? (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500 border border-slate-200">
            Assigned request not found.
          </div>
        ) : (
          <div className="space-y-6">
            {/* Step 1: Request Information */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {request.requestNumber}
                  </h2>
                  <RequestStatusBadge status={request.status} />
                  <PaymentStatusBadge status={request.paymentStatus} />
                </div>
                {request.finalFee > 0 && (
                  <p className="text-base font-bold text-emerald-700">
                    Final Fee: {formatBDT(request.finalFee)}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-xl">
                <div>
                  <p>
                    <strong>Customer:</strong> {request.customerName}
                  </p>
                  <p>
                    <strong>Phone:</strong> {request.customerPhone}
                  </p>
                  <p>
                    <strong>Address:</strong> {request.pickupAddress}, {request.areaName}
                  </p>
                </div>
                <div>
                  <p>
                    <strong>Preferred Date:</strong>{" "}
                    {new Date(request.preferredDate).toLocaleDateString()}
                  </p>
                  <p>
                    <strong>Preferred Slot:</strong> {request.preferredTimeSlot}
                  </p>
                  {request.instructions && (
                    <p>
                      <strong>Instructions:</strong> {request.instructions}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: Confirm Pickup Schedule */}
            {["APPROVED", "SCHEDULED"].includes(request.status) && (
              <form
                onSubmit={handleSchedule}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4"
              >
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <CalendarCheck className="h-4 w-4 text-emerald-600" />
                  Confirm Pickup Schedule
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Confirmed Pickup Date
                    </label>
                    <input
                      type="date"
                      required
                      value={confirmedDate}
                      onChange={(e) => setConfirmedDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pickup Time Slot
                    </label>
                    <select
                      value={confirmedTimeSlot}
                      onChange={(e) => setConfirmedTimeSlot(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-5 py-2 text-sm font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save &amp; Confirm Schedule
                </button>
              </form>
            )}

            {/* Step 3: Record Waste Collection & Calculate Final Fee */}
            {["APPROVED", "SCHEDULED"].includes(request.status) && (
              <form
                onSubmit={handleRecordCollection}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5"
              >
                <div>
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <Scale className="h-4 w-4 text-emerald-600" />
                    Record Actual Collected Waste
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Unit prices are locked. The backend calculates the final fee
                    automatically from actual weights.
                  </p>
                </div>

                <div className="space-y-3">
                  {request.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {item.categoryName}
                        </p>
                        <p className="text-xs text-slate-500">
                          Est: {item.estimatedWeight} kg • Rate: ৳{item.unitPrice}/kg
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold text-slate-700">
                          Actual (kg):
                        </label>
                        <input
                          type="number"
                          required
                          min="0.1"
                          step="0.1"
                          value={actualWeights[idx] ?? ""}
                          onChange={(e) => {
                            const next = [...actualWeights];
                            next[idx] = Number(e.target.value);
                            setActualWeights(next);
                          }}
                          className="w-28 rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-semibold"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-emerald-50 px-4 py-3 flex items-center justify-between text-sm font-bold text-emerald-900">
                  <span>
                    Calculated Final Fee Preview
                    {rawPreviewFee > 0 && rawPreviewFee < MIN_COLLECTION_FEE_BDT && (
                      <span className="ml-1.5 text-xs font-medium text-emerald-700">
                        (Min. ৳{MIN_COLLECTION_FEE_BDT} applied)
                      </span>
                    )}
                  </span>
                  <span>{formatBDT(previewFinalFee)}</span>
                </div>

                <ImageUpload
                  label="Collection Proof Image (Optional)"
                  value={proofImage}
                  onChange={setProofImage}
                  folder="dhakaclean/proofs"
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Collection Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={collectionNotes}
                    onChange={(e) => setCollectionNotes(e.target.value)}
                    placeholder="Notes about weight, sorting condition, or pickup..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit Collection &amp; Request Payment
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
