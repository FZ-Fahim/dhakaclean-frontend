"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Recycle,
  Menu,
  X,
  LayoutDashboard,
  User,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { getDashboardRoute } from "@/lib/roles";
import { clearTokenCache } from "@/lib/api";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const user = session?.user;
  const userRole = (user as Record<string, unknown> | undefined)?.role as string | undefined;
  const dashboardHref = getDashboardRoute(userRole);
  const profileHref =
    userRole === "customer" ? "/dashboard/profile" : dashboardHref;

  const handleLogout = async () => {
    clearTokenCache();
    await signOut();
    setDropdownOpen(false);
    setMobileOpen(false);
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#DDD8CE] bg-[#F5F2EB]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#133A2A] text-[#F5F2EB] group-hover:bg-[#0E2B1F] transition">
            <Recycle className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-bold tracking-tight text-[#111C18]">
              Dhaka<span className="text-[#133A2A]">Clean</span>
            </span>
            <span className="block font-mono text-[10px] font-medium uppercase tracking-wider text-[#C4552D]">
              Civic Recovery
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? "bg-[#133A2A] text-[#F5F2EB]"
                    : "text-[#4A5550] hover:text-[#111C18] hover:bg-white/70"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth / Profile Actions */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          {isPending ? (
            <div className="h-9 w-32 animate-pulse rounded-xl bg-slate-100" />
          ) : user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#133A2A]/10 text-[#133A2A] hover:bg-[#133A2A]/15 text-sm font-semibold transition"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-xl border border-[#DDD8CE] bg-white px-3 py-1.5 text-sm font-medium text-[#111C18] hover:border-[#133A2A] transition"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#133A2A] text-xs font-bold text-[#F5F2EB] uppercase">
                    {user.name?.charAt(0) || "U"}
                  </div>
                  <div className="text-left max-w-[120px] truncate">
                    <p className="text-xs font-semibold text-[#111C18] truncate">
                      {user.name}
                    </p>
                    <p className="text-[10px] capitalize text-[#C4552D] font-semibold">
                      {userRole || "customer"}
                    </p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-[#5C6762]" />
                </button>

                {dropdownOpen && (
                  <div
                    onMouseLeave={() => setDropdownOpen(false)}
                    className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-100 bg-white py-1.5 shadow-lg shadow-slate-900/10"
                  >
                    <Link
                      href={profileHref}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#4A5550] hover:text-[#111C18] hover:bg-white/70 transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-xl bg-[#133A2A] hover:bg-[#0E2B1F] text-[#F5F2EB] text-sm font-semibold transition"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Theme & Menu Buttons */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                pathname === link.href
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="block w-full text-center px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
                >
                  Dashboard ({userRole || "customer"})
                </Link>
                <Link
                  href={profileHref}
                  onClick={() => setMobileOpen(false)}
                  className="block w-full text-center px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full text-center px-4 py-2.5 rounded-xl bg-rose-50 text-rose-600 text-sm font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
