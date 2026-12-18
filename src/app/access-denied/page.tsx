import Link from "next/link";
import { ShieldAlert, Home } from "lucide-react";

export default function AccessDeniedPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900">403</h1>
        <h2 className="text-xl font-semibold text-slate-800">Access Denied</h2>
        <p className="text-sm text-slate-500">
          You do not have permission to view this dashboard or perform this action.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
        >
          <Home className="h-4 w-4" />
          Return Home
        </Link>
      </div>
    </div>
  );
}
