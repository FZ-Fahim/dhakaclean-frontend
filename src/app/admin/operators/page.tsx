"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Power, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { apiFetch } from "@/lib/api";

interface OperatorRow {
  _id: string;
  name: string;
  email: string;
  phone: string;
  area: string;
  isActive: boolean;
  assignedCount: number;
  completedCount: number;
}

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState<OperatorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("Dhaka");
  const [password, setPassword] = useState("");

  const loadOperators = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<OperatorRow[]>("/api/admin/operators");
      if (res.data) setOperators(res.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load operators");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOperators();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/create-operator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, area, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to create operator");

      toast.success("Operator account created!");
      setModalOpen(false);
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      loadOperators();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error creating operator");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (op: OperatorRow) => {
    try {
      await apiFetch(`/api/admin/operators/${op._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !op.isActive }),
      });
      toast.success(`Operator ${op.isActive ? "deactivated" : "activated"}`);
      loadOperators();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update operator");
    }
  };

  const handleDelete = async (op: OperatorRow) => {
    if (!confirm(`Delete or deactivate operator "${op.name}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/operators/${op._id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Operator updated");
      loadOperators();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete operator");
    }
  };

  return (
    <DashboardShell role="admin" title="Manage Dhaka Operators">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-slate-600">
            Only Admins can create, activate, or deactivate Operator accounts.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-semibold transition"
          >
            <Plus className="h-4 w-4" />
            Add Operator
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-6">
              <TableSkeleton rows={4} />
            </div>
          ) : operators.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              No operators found. Add one to begin assigning Dhaka pickups.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Operator</th>
                    <th className="px-5 py-3.5">Phone &amp; Zone</th>
                    <th className="px-5 py-3.5">Assigned / Completed</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {operators.map((op) => (
                    <tr key={op._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{op.name}</p>
                        <p className="text-xs text-slate-500">{op.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-slate-700">{op.phone || "—"}</p>
                        <p className="text-xs text-slate-400">{op.area || "Dhaka"}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                        {op.assignedCount} assigned •{" "}
                        <span className="text-emerald-700 font-bold">
                          {op.completedCount} completed
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            op.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {op.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => toggleActive(op)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Power className="h-3.5 w-3.5" />
                          {op.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(op)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">Create Operator</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1711-000000"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Dhaka Zone
                </label>
                <input
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Dhanmondi"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Temporary Password
                </label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create Operator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
