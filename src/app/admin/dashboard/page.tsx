"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Users,
  Truck,
  ClipboardList,
  Clock,
  CalendarCheck,
  CheckCircle2,
  Scale,
  Recycle,
  Banknote,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import { Skeleton } from "@/components/ui/Skeleton";

interface AdminOverviewData {
  kpis: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollected: number;
    totalRecycledWaste: number;
    totalRevenue: number;
  };
  charts: {
    monthlyRequests: Array<{ month: string; requests: number }>;
    monthlyRevenue: Array<{ month: string; revenue: number }>;
    wasteByCategory: Array<{ category: string; weight: number; recyclable: number }>;
    recycledVsNonRecycled: Array<{ name: string; value: number }>;
    statusDistribution: Array<{ status: string; count: number }>;
    areaWiseStats: Array<{ area: string; requestCount: number; collectedKg: number }>;
  };
}

const PIE_COLORS = ["#059669", "#94a3b8", "#0284c7", "#f59e0b", "#e11d48"];

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AdminOverviewData>("/api/admin/overview")
      .then((res) => {
        if (res.data) setData(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const kpiCards = data
    ? [
        { label: "Total Customers", value: data.kpis.totalCustomers, icon: Users },
        { label: "Total Operators", value: data.kpis.totalOperators, icon: Truck },
        { label: "Total Requests", value: data.kpis.totalRequests, icon: ClipboardList },
        { label: "Pending Requests", value: data.kpis.pendingRequests, icon: Clock },
        { label: "Scheduled Pickups", value: data.kpis.scheduledPickups, icon: CalendarCheck },
        { label: "Completed Requests", value: data.kpis.completedRequests, icon: CheckCircle2 },
        {
          label: "Waste Collected",
          value: `${data.kpis.totalWasteCollected} kg`,
          icon: Scale,
        },
        {
          label: "Recycled Waste",
          value: `${data.kpis.totalRecycledWaste} kg`,
          icon: Recycle,
        },
        {
          label: "Total Revenue",
          value: formatBDT(data.kpis.totalRevenue),
          icon: Banknote,
        },
      ]
    : [];

  return (
    <DashboardShell role="admin" title="Admin Overview & Analytics">
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full" />
          ))}
        </div>
      ) : !data ? (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500 border border-slate-200">
          Unable to load admin analytics. Ensure the Express backend is running.
        </div>
      ) : (
        <div className="space-y-8">
          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl bg-white border border-slate-200/80 p-5 flex items-center justify-between shadow-sm"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500">{card.label}</p>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">
                      {card.value}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Requests */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                Monthly Collection Requests
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.monthlyRequests}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="requests" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Monthly Revenue */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                Monthly Revenue (BDT)
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.charts.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#0284c7"
                      strokeWidth={2.5}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Waste Category Distribution */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                Waste Category Distribution (kg)
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.wasteByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis dataKey="category" fontSize={11} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="weight" name="Collected (kg)" fill="#059669" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="recyclable" name="Recycled (kg)" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recycled vs Non-Recycled */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                Recycled vs Non-Recycled Waste
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.charts.recycledVsNonRecycled}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {data.charts.recycledVsNonRecycled.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Status Distribution & Dhaka Area Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                Request Status Distribution
              </h2>
              <div className="space-y-2.5">
                {data.charts.statusDistribution.length === 0 ? (
                  <p className="text-xs text-slate-500">No requests recorded yet.</p>
                ) : (
                  data.charts.statusDistribution.map((s) => (
                    <div
                      key={s.status}
                      className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 last:border-0"
                    >
                      <span className="font-medium text-slate-700">
                        {s.status.replaceAll("_", " ")}
                      </span>
                      <span className="font-bold text-emerald-700">{s.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                Dhaka Area-Wise Collection Stats
              </h2>
              <div className="space-y-2.5">
                {data.charts.areaWiseStats.length === 0 ? (
                  <p className="text-xs text-slate-500">No area stats recorded yet.</p>
                ) : (
                  data.charts.areaWiseStats.map((a) => (
                    <div
                      key={a.area}
                      className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 last:border-0"
                    >
                      <span className="font-medium text-slate-700">{a.area}</span>
                      <span className="text-xs text-slate-600">
                        {a.requestCount} requests •{" "}
                        <strong className="text-emerald-700">{a.collectedKg} kg</strong>
                      </span>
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
