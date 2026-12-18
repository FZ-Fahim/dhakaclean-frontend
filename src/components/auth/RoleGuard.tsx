"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { UserRole } from "@/lib/roles";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const userRole = ((session.user as Record<string, unknown>).role as UserRole) || "customer";
    if (!allowedRoles.includes(userRole)) {
      router.replace("/access-denied");
    }
  }, [session, isPending, allowedRoles, router]);

  if (isPending) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!session?.user) return null;

  const userRole = ((session.user as Record<string, unknown>).role as UserRole) || "customer";
  if (!allowedRoles.includes(userRole)) return null;

  return <>{children}</>;
}
