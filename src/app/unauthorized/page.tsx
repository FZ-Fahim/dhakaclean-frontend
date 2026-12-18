import Link from "next/link";
import { Lock, LogIn } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <Lock className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900">401</h1>
        <h2 className="text-xl font-semibold text-slate-800">
          Authentication Required
        </h2>
        <p className="text-sm text-slate-500">
          You need to sign in to access this page or resource.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
        >
          <LogIn className="h-4 w-4" />
          Go to Login
        </Link>
      </div>
    </div>
  );
}
