"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  ClipboardList,
  BellRing,
  CalendarCheck,
  Truck,
  CheckCircle2,
  Scale,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";

interface OperatorOverview {
  stats: {
    totalAssigned: number;
    newAssigned: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWeight: number;
  };
  charts: {
    wasteByCategory: Array<{ category: string; weight: number }>;
    statusDistribution: Array<{ status: string; count: number }>;
  };
}

export default function OperatorDashboardPage() {
  const [data, setData] = useState<OperatorOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<OperatorOverview>("/api/operator/overview")
      .then((res) => {
        if (res.data) setData(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = data
    ? [
        { label: "Total Assigned", value: data.stats.totalAssigned, icon: ClipboardList },
        { label: "New Assigned", value: data.stats.newAssigned, icon: BellRing },
        { label: "Scheduled Pickups", value: data.stats.scheduledPickups, icon: CalendarCheck },
        { label: "Collected / Paid", value: data.stats.collectedRequests, icon: Truck },
        { label: "Completed", value: data.stats.completedRequests, icon: CheckCircle2 },
        {
          label: "Total Collected Weight",
          value: `${data.stats.totalCollectedWeight} kg`,
          icon: Scale,
        },
      ]
    : [];

  return (
    <DashboardShell role="operator" title="Operator Dashboard">
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : !data ? (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500 border border-slate-200">
          Unable to load operator statistics.
        </div>
      ) : (
        <div className="space-y-8">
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                Collected Waste by Category (kg)
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.wasteByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis dataKey="category" fontSize={11} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="weight" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                Assigned Request Status Breakdown
              </h2>
              <div className="space-y-2.5">
                {data.charts.statusDistribution.length === 0 ? (
                  <p className="text-xs text-slate-500">No assigned requests yet.</p>
                ) : (
                  data.charts.statusDistribution.map((s) => (
                    <div
                      key={s.status}
                      className="flex items-center justify-between text-sm py-2 border-b border-slate-100 last:border-0"
                    >
                      <span className="text-slate-700">
                        {s.status.replaceAll("_", " ")}
                      </span>
                      <span className="font-bold text-emerald-700">{s.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
