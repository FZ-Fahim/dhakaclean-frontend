"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Truck, Recycle, Building2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { WasteCategory } from "@/types";
import { CardSkeleton } from "@/components/ui/Skeleton";

export default function ServicesPage() {
  const { data: session } = useSession();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<WasteCategory[]>("/api/public/categories", { auth: false })
      .then((res) => {
        if (res.data) setCategories(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pickupHref = session?.user ? "/dashboard/request-pickup" : "/login";

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-gradient-to-br from-emerald-950 to-teal-900 text-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Our Services
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
            Doorstep Waste Collection &amp; Recovery in Dhaka
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/85 mt-3">
            Every active waste category managed by our Dhaka operations team is
            available for scheduled residential and commercial pickup.
          </p>
        </div>
      </section>

      {/* Service Highlights */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/50">
          <Truck className="h-7 w-7 text-emerald-600 mb-3" />
          <h3 className="font-bold text-slate-900">Household Doorstep Pickup</h3>
          <p className="text-sm text-slate-600 mt-1.5">
            Convenient morning, afternoon, and evening pickup slots across Dhaka
            North and South.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/50">
          <Building2 className="h-7 w-7 text-emerald-600 mb-3" />
          <h3 className="font-bold text-slate-900">Office &amp; Commercial Recovery</h3>
          <p className="text-sm text-slate-600 mt-1.5">
            Bulk paper, cardboard, and e-waste collection with transparent digital
            weighing and invoicing.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/50">
          <Recycle className="h-7 w-7 text-emerald-600 mb-3" />
          <h3 className="font-bold text-slate-900">Certified Sorting &amp; Recycling</h3>
          <p className="text-sm text-slate-600 mt-1.5">
            Every kilogram is tracked from pickup to Dhaka recycling centers with
            full transparency.
          </p>
        </div>
      </section>

      {/* Dynamic Category-Based Services */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Available Collection Services
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Dynamically synced with active waste categories in our system.
            </p>
          </div>
          <Link
            href={pickupHref}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-sm font-semibold transition"
          >
            Request Pickup
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition"
              >
                <div className="h-44 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      {cat.name} Collection
                    </h3>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      ৳{cat.pricePerKg}/kg
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 flex-1">
                    {cat.description}
                  </p>
                  {cat.examples?.length > 0 && (
                    <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                      {cat.examples.slice(0, 3).map((ex) => (
                        <li key={ex} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>{ex}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link
                    href={pickupHref}
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 text-sm font-semibold transition"
                  >
                    Request Pickup
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
