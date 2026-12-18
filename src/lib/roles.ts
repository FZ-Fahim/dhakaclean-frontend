export type UserRole = "customer" | "operator" | "admin";

export function getDashboardRoute(role?: string | null): string {
  switch (role) {
    case "admin":
      return "/admin/dashboard";
    case "operator":
      return "/operator/dashboard";
    case "customer":
    default:
      return "/dashboard";
  }
}

export function formatBDT(amount: number): string {
  return `৳${Number(amount || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}
