"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";

function PaymentResultContent() {
  const params = useSearchParams();
  const status = params.get("status");
  const tranId = params.get("tran_id");
  const requestId = params.get("requestId");

  return (
    <div className="max-w-md mx-auto rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm space-y-4">
      {status === "success" ? (
        <>
          <CheckCircle2 className="h-14 w-14 text-emerald-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-900">Payment Verified!</h2>
          <p className="text-sm text-slate-600">
            Your SSLCommerz payment was verified on our server. Transaction ID:{" "}
            <strong className="font-mono">{tranId}</strong>
          </p>
        </>
      ) : status === "cancelled" ? (
        <>
          <AlertCircle className="h-14 w-14 text-amber-500 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-900">Payment Cancelled</h2>
          <p className="text-sm text-slate-600">
            You cancelled the payment session. You can retry payment anytime from
            your request details page.
          </p>
        </>
      ) : (
        <>
          <XCircle className="h-14 w-14 text-rose-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-900">Payment Failed</h2>
          <p className="text-sm text-slate-600">
            The payment could not be verified. No charges were confirmed. You can
            retry from your request page.
          </p>
        </>
      )}

      <div className="pt-3 flex justify-center gap-3">
        {requestId && (
          <Link
            href={`/dashboard/requests/${requestId}`}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
          >
            View Request
          </Link>
        )}
        <Link
          href="/dashboard/payments"
          className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold"
        >
          Payment History
        </Link>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <DashboardShell role="customer" title="Payment Status">
      <Suspense fallback={<p className="text-sm text-slate-500">Loading result...</p>}>
        <PaymentResultContent />
      </Suspense>
    </DashboardShell>
  );
}
