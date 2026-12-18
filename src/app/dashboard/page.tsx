"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Clock,
  CalendarCheck,
  CheckCircle2,
  Scale,
  Banknote,
  PlusCircle,
  ArrowRight,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequestStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import { CollectionRequest } from "@/types";

interface CustomerOverview {
  stats: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollected: number;
    totalAmountPaid: number;
  };
  recentRequests: CollectionRequest[];
  statusOverview: Array<{ status: string; count: number }>;
}

export default function CustomerDashboardPage() {
  const [data, setData] = useState<CustomerOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<CustomerOverview>("/api/customer/overview")
      .then((res) => {
        if (res.data) setData(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = data
    ? [
        { label: "Total Requests", value: data.stats.totalRequests, icon: ClipboardList },
        { label: "Pending Requests", value: data.stats.pendingRequests, icon: Clock },
        { label: "Scheduled Pickups", value: data.stats.scheduledPickups, icon: CalendarCheck },
        { label: "Completed Collections", value: data.stats.completedCollections, icon: CheckCircle2 },
        {
          label: "Waste Collected",
          value: `${data.stats.totalWasteCollected} kg`,
          icon: Scale,
        },
        {
          label: "Total Amount Paid",
          value: formatBDT(data.stats.totalAmountPaid),
          icon: Banknote,
        },
      ]
    : [];

  return (
    <DashboardShell role="customer" title="Customer Dashboard">
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : !data ? (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500 border border-slate-200">
          Could not load your dashboard. Please ensure the backend is running.
        </div>
      ) : (
        <div className="space-y-8">
          {/* Quick Action */}
          <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div>
              <h2 className="text-lg font-bold">Ready to recycle today?</h2>
              <p className="text-xs sm:text-sm text-emerald-50 mt-0.5">
                Book a doorstep waste pickup anywhere in our active Dhaka zones.
              </p>
            </div>
            <Link
              href="/dashboard/request-pickup"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 px-5 py-2.5 text-sm font-bold shrink-0 transition"
            >
              <PlusCircle className="h-4 w-4" />
              Request Waste Pickup
            </Link>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.label}
                  className="rounded-2xl bg-white border border-slate-200/80 p-5 flex items-center justify-between shadow-sm"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500">{c.label}</p>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">
                      {c.value}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Requests */}
            <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Recent Collection Requests
                </h3>
                <Link
                  href="/dashboard/requests"
                  className="text-xs font-semibold text-emerald-600 hover:underline inline-flex items-center gap-1"
                >
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {data.recentRequests.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  You haven&apos;t submitted any collection requests yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.recentRequests.map((req) => (
                    <Link
                      key={req._id}
                      href={`/dashboard/requests/${req._id}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 hover:bg-slate-50/70 px-2 rounded-xl transition"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {req.requestNumber}
                        </p>
                        <p className="text-xs text-slate-500">
                          {req.areaName} • {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <RequestStatusBadge status={req.status} />
                        <PaymentStatusBadge status={req.paymentStatus} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Status Overview */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-4">
                Request Status Overview
              </h3>
              {data.statusOverview.length === 0 ? (
                <p className="text-xs text-slate-500">No status history yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {data.statusOverview.map((s) => (
                    <div
                      key={s.status}
                      className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 last:border-0"
                    >
                      <span className="text-slate-600">
                        {s.status.replaceAll("_", " ")}
                      </span>
                      <span className="font-bold text-emerald-700">{s.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
