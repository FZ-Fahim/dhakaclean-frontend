import Link from "next/link";
import { Recycle, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#111C18] text-[#B8CEC4] border-t border-[#1F2F28]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#133A2A] border border-white/10 text-[#F5F2EB]">
                <Recycle className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-[#F5F2EB]">
                Dhaka<span className="text-[#E38B67]">Clean</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Dhaka&apos;s smart waste collection and recycling platform—connecting
              households and businesses with verified collectors and circular
              recovery hubs.
            </p>
            {/* Social Links (Latest X Logo included) */}
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X (formerly Twitter)"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition"
              >
                <svg
                  className="h-4 w-4 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition text-xs font-bold"
              >
                FB
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition text-xs font-bold"
              >
                IN
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-emerald-400 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-emerald-400 transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-emerald-400 transition">
                  Our Services
                </Link>
              </li>
              <li>
                <Link
                  href="/waste-categories"
                  className="hover:text-emerald-400 transition"
                >
                  Waste Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/request-pickup"
                  className="hover:text-emerald-400 transition"
                >
                  Request Pickup
                </Link>
              </li>
            </ul>
          </div>

          {/* Waste Categories */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Waste Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/waste-categories"
                  className="hover:text-emerald-400 transition"
                >
                  Plastic &amp; PET Bottles
                </Link>
              </li>
              <li>
                <Link
                  href="/waste-categories"
                  className="hover:text-emerald-400 transition"
                >
                  Paper &amp; Cardboard
                </Link>
              </li>
              <li>
                <Link
                  href="/waste-categories"
                  className="hover:text-emerald-400 transition"
                >
                  E-Waste &amp; Electronics
                </Link>
              </li>
              <li>
                <Link
                  href="/waste-categories"
                  className="hover:text-emerald-400 transition"
                >
                  Glass, Metal &amp; Organic
                </Link>
              </li>
            </ul>
          </div>

          {/* Dhaka Contact Info */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Dhaka Headquarters
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>House 12, Road 71, Gulshan 2, Dhaka 1212, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>+880 1711-000999</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>support@dhakaclean.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 DhakaClean. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-slate-300 transition">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-300 transition">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
