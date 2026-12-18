"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle2, Loader2, Recycle } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequestStatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { CollectionRequest, RecyclingCenter } from "@/types";

interface ItemDraft {
  recyclableWeight: number;
  nonRecyclableWeight: number;
  recyclingCenterId: string;
  processingNotes: string;
}

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, ItemDraft[]>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [reqRes, centerRes] = await Promise.all([
        apiFetch<CollectionRequest[]>("/api/operator/recycling"),
        apiFetch<RecyclingCenter[]>("/api/public/centers", { auth: false }),
      ]);
      if (centerRes.data) setCenters(centerRes.data);
      if (reqRes.data) {
        setRequests(reqRes.data);
        const initDrafts: Record<string, ItemDraft[]> = {};
        for (const r of reqRes.data) {
          initDrafts[r._id] = r.items.map((item) => ({
            recyclableWeight:
              item.processingStatus === "PROCESSED"
                ? item.recyclableWeight
                : item.actualWeight,
            nonRecyclableWeight:
              item.processingStatus === "PROCESSED" ? item.nonRecyclableWeight : 0,
            recyclingCenterId: item.recyclingCenterId || "",
            processingNotes: item.processingNotes || "",
          }));
        }
        setDrafts(initDrafts);
      }
    } catch {
      toast.error("Failed to load recycling queue");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateDraft = (
    reqId: string,
    index: number,
    field: keyof ItemDraft,
    value: string | number
  ) => {
    setDrafts((prev) => {
      const list = [...(prev[reqId] || [])];
      list[index] = { ...list[index], [field]: value };
      return { ...prev, [reqId]: list };
    });
  };

  const handleSaveSorting = async (req: CollectionRequest) => {
    const list = drafts[req._id] || [];
    for (let i = 0; i < req.items.length; i++) {
      const actual = req.items[i].actualWeight;
      const rec = Number(list[i]?.recyclableWeight || 0);
      const nonRec = Number(list[i]?.nonRecyclableWeight || 0);
      if (Math.abs(rec + nonRec - actual) > 0.01) {
        toast.error(
          `${req.items[i].categoryName}: Recyclable (${rec}) + Non-Recyclable (${nonRec}) must equal Actual Weight (${actual} kg).`
        );
        return;
      }
    }

    setSavingId(req._id);
    try {
      await apiFetch(`/api/operator/requests/${req._id}/recycle`, {
        method: "PATCH",
        body: JSON.stringify({
          items: list.map((d, index) => ({
            index,
            recyclableWeight: Number(d.recyclableWeight),
            nonRecyclableWeight: Number(d.nonRecyclableWeight),
            recyclingCenterId: d.recyclingCenterId || undefined,
            processingNotes: d.processingNotes,
          })),
        }),
      });
      toast.success("Recycling quantities saved!");
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save sorting");
    } finally {
      setSavingId(null);
    }
  };

  const handleComplete = async (reqId: string) => {
    setSavingId(reqId);
    try {
      await apiFetch(`/api/operator/requests/${reqId}/complete`, {
        method: "PATCH",
      });
      toast.success("Request marked as COMPLETED!");
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to complete request");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <DashboardShell role="operator" title="Waste Sorting & Recycling">
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          No paid collection requests are waiting for recycling right now.
        </div>
      ) : (
        <div className="space-y-6">
          {requests.map((req) => {
            const allProcessed = req.items.every(
              (i) => i.processingStatus === "PROCESSED"
            );
            const isCompleted = req.status === "COMPLETED";
            const itemDrafts = drafts[req._id] || [];

            return (
              <div
                key={req._id}
                className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-lg font-extrabold text-slate-900">
                        {req.requestNumber}
                      </h2>
                      <RequestStatusBadge status={req.status} />
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {req.customerName} • {req.areaName}
                    </p>
                  </div>

                  {!isCompleted && allProcessed && (
                    <button
                      type="button"
                      disabled={savingId === req._id}
                      onClick={() => handleComplete(req._id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Mark Request COMPLETED
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {req.items.map((item, idx) => {
                    const draft = itemDrafts[idx] || {
                      recyclableWeight: item.actualWeight,
                      nonRecyclableWeight: 0,
                      recyclingCenterId: "",
                      processingNotes: "",
                    };
                    return (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-slate-900 text-sm">
                            {item.categoryName} — Actual:{" "}
                            <span className="text-emerald-700">
                              {item.actualWeight} kg
                            </span>
                          </p>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              item.processingStatus === "PROCESSED"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {item.processingStatus}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Recyclable (kg)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              disabled={isCompleted}
                              value={draft.recyclableWeight}
                              onChange={(e) =>
                                updateDraft(
                                  req._id,
                                  idx,
                                  "recyclableWeight",
                                  Number(e.target.value)
                                )
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Non-Recyclable (kg)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              disabled={isCompleted}
                              value={draft.nonRecyclableWeight}
                              onChange={(e) =>
                                updateDraft(
                                  req._id,
                                  idx,
                                  "nonRecyclableWeight",
                                  Number(e.target.value)
                                )
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Recycling Center (Optional)
                            </label>
                            <select
                              disabled={isCompleted}
                              value={draft.recyclingCenterId}
                              onChange={(e) =>
                                updateDraft(
                                  req._id,
                                  idx,
                                  "recyclingCenterId",
                                  e.target.value
                                )
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm"
                            >
                              <option value="">Direct Sorting Hub</option>
                              {centers.map((c) => (
                                <option key={c._id} value={c._id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <input
                          type="text"
                          disabled={isCompleted}
                          value={draft.processingNotes}
                          onChange={(e) =>
                            updateDraft(req._id, idx, "processingNotes", e.target.value)
                          }
                          placeholder="Processing notes..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                    );
                  })}
                </div>

                {!isCompleted && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={savingId === req._id}
                      onClick={() => handleSaveSorting(req)}
                      className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-5 py-2 text-sm font-semibold disabled:opacity-60"
                    >
                      {savingId === req._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Recycle className="h-4 w-4" />
                      )}
                      Save Sorting &amp; Recycling
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
