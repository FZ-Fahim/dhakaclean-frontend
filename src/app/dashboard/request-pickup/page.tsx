"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import { ServiceArea, WasteCategory } from "@/types";

interface SelectedItem {
  category: WasteCategory;
  estimatedWeight: number;
  description: string;
  wasteImage: string;
}

const TIME_SLOTS = [
  "09:00 AM - 12:00 PM",
  "12:00 PM - 03:00 PM",
  "03:00 PM - 06:00 PM",
  "06:00 PM - 08:00 PM",
];

export default function RequestPickupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [createdNumber, setCreatedNumber] = useState<string | null>(null);

  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [serviceAreaId, setServiceAreaId] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0]);
  const [instructions, setInstructions] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch<WasteCategory[]>("/api/public/categories", { auth: false }),
      apiFetch<ServiceArea[]>("/api/public/areas", { auth: false }),
    ])
      .then(([catRes, areaRes]) => {
        if (catRes.data) setCategories(catRes.data);
        if (areaRes.data) {
          setAreas(areaRes.data);
          if (areaRes.data.length > 0) setServiceAreaId(areaRes.data[0]._id);
        }
      })
      .catch(() => toast.error("Failed to load categories or Dhaka areas"))
      .finally(() => setLoadingInit(false));
  }, []);

  const toggleCategory = (cat: WasteCategory) => {
    setSelectedItems((prev) => {
      const exists = prev.find((i) => i.category._id === cat._id);
      if (exists) return prev.filter((i) => i.category._id !== cat._id);
      return [
        ...prev,
        { category: cat, estimatedWeight: 2, description: "", wasteImage: "" },
      ];
    });
  };

  const updateItem = (
    catId: string,
    field: "estimatedWeight" | "description" | "wasteImage",
    value: string | number
  ) => {
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.category._id === catId ? { ...item, [field]: value } : item
      )
    );
  };

  const MIN_ORDER_AMOUNT = 75;
  const estimatedTotal = selectedItems.reduce(
    (sum, item) => sum + item.estimatedWeight * item.category.pricePerKg,
    0
  );

  const selectedAreaObj = areas.find((a) => a._id === serviceAreaId);

  const handleSubmit = async () => {
    if (estimatedTotal <= MIN_ORDER_AMOUNT) {
      toast.error(
        `Order total must be above ৳${MIN_ORDER_AMOUNT} to place a pickup request.`
      );
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        items: selectedItems.map((i) => ({
          categoryId: i.category._id,
          estimatedWeight: Number(i.estimatedWeight),
          description: i.description,
          wasteImage: i.wasteImage,
        })),
        serviceAreaId,
        pickupAddress,
        preferredDate,
        preferredTimeSlot,
        instructions,
      };

      const res = await apiFetch<{ _id: string; requestNumber: string }>(
        "/api/customer/requests",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      if (res.data) {
        setCreatedId(res.data._id);
        setCreatedNumber(res.data.requestNumber);
        setStep(5);
        toast.success("Pickup request submitted!");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  const canNextStep = () => {
    if (step === 1) return selectedItems.length > 0;
    if (step === 2)
      return (
        selectedItems.every((i) => i.estimatedWeight >= 0.5) &&
        estimatedTotal > MIN_ORDER_AMOUNT
      );
    if (step === 3)
      return Boolean(serviceAreaId && pickupAddress.trim().length >= 5 && preferredDate);
    return true;
  };

  return (
    <DashboardShell role="customer" title="Request Waste Pickup">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            "1. Categories",
            "2. Quantities",
            "3. Pickup Info",
            "4. Review",
            "5. Submitted",
          ].map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <div
                key={label}
                className={`rounded-xl px-3 py-2.5 text-center text-xs font-semibold border transition ${
                  active
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                    : done
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-white text-slate-500 border-slate-200"
                }`}
              >
                {label}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          {loadingInit ? (
            <p className="text-sm text-slate-500">Loading active categories &amp; Dhaka areas...</p>
          ) : step === 1 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">
                Step 1: Select Waste Categories
              </h2>
              <p className="text-xs text-slate-500">
                Select one or more active waste categories for this pickup.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat) => {
                  const isSelected = selectedItems.some(
                    (i) => i.category._id === cat._id
                  );
                  return (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-500/20"
                          : "border-slate-200 hover:border-emerald-300"
                      }`}
                    >
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-14 w-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-slate-900 truncate">
                          {cat.name}
                        </p>
                        <p className="text-xs text-emerald-700 font-semibold">
                          ৳{cat.pricePerKg}/kg
                        </p>
                      </div>
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                          isSelected
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : "border-slate-300"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : step === 2 ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Step 2: Estimated Waste Quantities
                </h2>
                <p className="text-xs text-slate-500">
                  Estimated weights are for planning only. Final fees use actual
                  weights recorded by your DhakaClean operator.
                </p>
              </div>
              {selectedItems.map((item) => (
                <div
                  key={item.category._id}
                  className="rounded-xl border border-slate-200 p-4 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">
                      {item.category.name}
                    </h3>
                    <span className="text-xs font-semibold text-emerald-700">
                      ৳{item.category.pricePerKg}/kg
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Estimated Weight (kg)
                      </label>
                      <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        value={item.estimatedWeight}
                        onChange={(e) =>
                          updateItem(
                            item.category._id,
                            "estimatedWeight",
                            Number(e.target.value)
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Optional Description
                      </label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          updateItem(item.category._id, "description", e.target.value)
                        }
                        placeholder="e.g. 2 bags of PET bottles"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <ImageUpload
                    label="Optional Waste Photo"
                    value={item.wasteImage}
                    onChange={(url) =>
                      updateItem(item.category._id, "wasteImage", url)
                    }
                    folder="dhakaclean/waste"
                  />
                </div>
              ))}
              <div
                className={`rounded-xl px-4 py-3 border text-sm flex items-center justify-between ${
                  estimatedTotal > MIN_ORDER_AMOUNT
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}
              >
                <div>
                  <p className="font-semibold">
                    Estimated Order Total: ৳{estimatedTotal.toFixed(2)}
                  </p>
                  {estimatedTotal <= MIN_ORDER_AMOUNT && (
                    <p className="text-xs mt-0.5">
                      Order total must be above ৳{MIN_ORDER_AMOUNT} to proceed.
                      Please add more items or increase weight.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : step === 3 ? (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">
                Step 3: Dhaka Pickup Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Active Dhaka Service Area
                  </label>
                  <select
                    value={serviceAreaId}
                    onChange={(e) => setServiceAreaId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                  >
                    {areas.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.name} ({a.city})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Preferred Pickup Date
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Detailed Pickup Address (House, Road, Block, Flat)
                </label>
                <input
                  type="text"
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  placeholder="House 24, Road 11, Block E, Banani, Dhaka"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Preferred Time Slot
                </label>
                <select
                  value={preferredTimeSlot}
                  onChange={(e) => setPreferredTimeSlot(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Additional Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Call before arriving at the main gate..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          ) : step === 4 ? (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-slate-900">
                Step 4: Review Your Pickup Request
              </h2>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm text-slate-700">
                <p>
                  <span className="text-slate-500">Dhaka Area:</span>{" "}
                  <strong className="font-semibold text-slate-900">
                    {selectedAreaObj?.name} ({selectedAreaObj?.city})
                  </strong>
                </p>
                <p>
                  <span className="text-slate-500">Address:</span>{" "}
                  <strong className="font-semibold text-slate-900">{pickupAddress}</strong>
                </p>
                <p>
                  <span className="text-slate-500">Preferred Slot:</span>{" "}
                  <strong className="font-semibold text-slate-900">
                    {preferredDate} • {preferredTimeSlot}
                  </strong>
                </p>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {selectedItems.map((i) => (
                  <div
                    key={i.category._id}
                    className="flex items-center justify-between px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {i.category.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {i.estimatedWeight} kg × ৳{i.category.pricePerKg}/kg
                      </p>
                    </div>
                    <p className="font-bold text-slate-900">
                      {formatBDT(i.estimatedWeight * i.category.pricePerKg)}
                    </p>
                  </div>
                ))}
                <div className="flex items-center justify-between px-4 py-3 bg-emerald-50/70 font-bold text-emerald-900">
                  <span>Estimated Collection Fee</span>
                  <span>{formatBDT(estimatedTotal)}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 space-y-4">
              <CheckCircle2 className="h-14 w-14 text-emerald-600 mx-auto" />
              <h2 className="text-2xl font-bold text-slate-900">
                Request Submitted Successfully!
              </h2>
              <p className="text-sm text-slate-600">
                Your Request Number is{" "}
                <strong className="text-emerald-700">{createdNumber}</strong>.
                Our Dhaka admin team will review and assign an operator shortly.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => router.push(`/dashboard/requests/${createdId}`)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                >
                  View Request Details
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/dashboard/requests")}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold"
                >
                  My Requests
                </button>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          {step < 5 && (
            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  disabled={!canNextStep()}
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit Request
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
