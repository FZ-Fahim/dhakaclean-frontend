"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Leaf,
  MapPin,
  Recycle,
  Scale,
  ShieldCheck,
  Sparkles,
  Truck,
  UserCheck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { ServiceArea, WasteCategory } from "@/types";
import { CardSkeleton } from "@/components/ui/Skeleton";

const steps = [
  {
    step: "01",
    title: "Submit Pickup Request",
    desc: "Choose waste categories, enter estimated weight, and pick a Dhaka time slot.",
    icon: ClipboardList,
  },
  {
    step: "02",
    title: "Admin Approves & Assigns",
    desc: "Our Dhaka operations team verifies the request and dispatches a local operator.",
    icon: UserCheck,
  },
  {
    step: "03",
    title: "Operator Collects Waste",
    desc: "The operator arrives at your doorstep, weighs each category, and records proof.",
    icon: Truck,
  },
  {
    step: "04",
    title: "Pay Verified Fee",
    desc: "Final fee is calculated automatically from actual weight—pay safely via SSLCommerz.",
    icon: CreditCard,
  },
  {
    step: "05",
    title: "Sorted & Recycled",
    desc: "Waste is sorted at Dhaka recovery hubs into recyclable & non-recyclable streams.",
    icon: Recycle,
  },
];

const benefits = [
  {
    title: "Verified Dhaka Collectors",
    desc: "Trained, background-checked operators serving residential & commercial zones across DNCC and DSCC.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent Per-KG Pricing",
    desc: "No guesswork. Final fees are computed strictly from actual weighed quantities at your doorstep.",
    icon: Scale,
  },
  {
    title: "Secure SSLCommerz Payments",
    desc: "Pay seamlessly using bKash, Nagad, cards, or net banking with instant server-side verification.",
    icon: CreditCard,
  },
  {
    title: "Measurable Eco Impact",
    desc: "Track exactly how many kilograms of your waste were diverted from landfills and recycled.",
    icon: Leaf,
  },
];

export default function HomePage() {
  const { data: session } = useSession();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [stats, setStats] = useState({
    activeAreas: 8,
    activeCategories: 6,
    totalCollectedKg: 0,
    totalRecycledKg: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPublicData() {
      try {
        const [catRes, areaRes, statsRes] = await Promise.all([
          apiFetch<WasteCategory[]>("/api/public/categories", { auth: false }),
          apiFetch<ServiceArea[]>("/api/public/areas", { auth: false }),
          apiFetch<{
            activeAreas: number;
            activeCategories: number;
            totalCollectedKg: number;
            totalRecycledKg: number;
          }>("/api/public/stats", { auth: false }),
        ]);
        if (catRes.data) setCategories(catRes.data);
        if (areaRes.data) setAreas(areaRes.data);
        if (statsRes.data) setStats(statsRes.data);
      } catch {
        // Keep graceful fallback when backend isn't started yet
      } finally {
        setLoading(false);
      }
    }
    loadPublicData();
  }, []);

  const pickupHref = session?.user ? "/dashboard/request-pickup" : "/login";

  return (
    <div className="overflow-x-hidden">
      {/* Section 1: Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-800/70 border border-emerald-700/60 px-4 py-1.5 text-xs font-semibold text-emerald-200">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              Serving Dhaka North &amp; South City Zones
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Smart Waste Collection &amp;{" "}
              <span className="text-emerald-400">Recycling</span> for Dhaka
            </h1>
            <p className="text-base sm:text-lg text-emerald-100/90 max-w-xl leading-relaxed">
              Schedule doorstep waste pickups for your home or office in minutes.
              We weigh transparently, collect responsibly, and route recyclables
              to Dhaka&apos;s circular recovery hubs.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={pickupHref}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3.5 text-sm shadow-lg shadow-emerald-950/30 transition"
              >
                Request Waste Pickup
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3.5 text-sm backdrop-blur transition"
              >
                Explore Services
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <div className="overflow-hidden rounded-3xl border border-emerald-700/50 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80"
                alt="DhakaClean Smart Waste Collection and Recycling"
                className="h-[340px] sm:h-[420px] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-6 right-6 sm:right-auto sm:w-72 rounded-2xl bg-white p-4 text-slate-900 shadow-xl border border-emerald-100">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Active Dhaka Coverage
                  </p>
                  <p className="text-base font-bold text-slate-900">
                    {stats.activeAreas}+ Zones &amp; {stats.activeCategories} Categories
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Dynamic Waste Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Accepted Materials
            </span>
            <h2 className="text-3xl font-bold text-slate-900 mt-1">
              Waste Categories We Collect
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              Live categories managed directly by our Dhaka operations team with
              transparent per-kilogram collection pricing.
            </p>
          </div>
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            View All Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
            Active waste categories will appear here once the backend is connected.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.slice(0, 6).map((cat, i) => (
              <motion.div
                key={cat._id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-sm hover:shadow-md transition"
              >
                <div className="h-48 w-full overflow-hidden bg-slate-100">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{cat.name}</h3>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      ৳{cat.pricePerKg}/kg
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-2 flex-1">
                    {cat.description}
                  </p>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      href={`/waste-categories?selected=${cat.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                    >
                      Learn More
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={pickupHref}
                      className="text-xs font-semibold text-slate-600 hover:text-emerald-700"
                    >
                      Request Pickup
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Why Choose Us */}
      <section className="bg-slate-50 py-20 border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Why DhakaClean
            </span>
            <h2 className="text-3xl font-bold text-slate-900 mt-1">
              Built for Modern Dhaka Households &amp; Businesses
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white p-6 border border-slate-200/70 shadow-sm flex flex-col"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            5-Step Process
          </span>
          <h2 className="text-3xl font-bold text-slate-900 mt-1">
            How DhakaClean Works
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="relative rounded-2xl border border-emerald-100 bg-emerald-50/30 p-5 flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xl font-extrabold text-emerald-200">
                    {s.step}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 5: Recycling Awareness */}
      <section className="bg-emerald-950 text-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Recycling Awareness
            </span>
            <h2 className="text-3xl font-bold leading-snug">
              Every Kilogram Sorted Keeps Dhaka&apos;s Landfills Cleaner
            </h2>
            <p className="text-sm sm:text-base text-emerald-100/85 leading-relaxed">
              Dhaka generates over 6,500 tons of solid waste daily. Separating dry
              plastics, paper, metal, and e-waste at home prevents toxic leachate
              around Matuail and Aminbazar and gives materials a second life.
            </p>
            <ul className="space-y-3 text-sm text-emerald-100">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                Rinse PET bottles &amp; food containers before bagging
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                Keep cardboard &amp; office paper dry for 100% pulp recovery
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                Never mix batteries or e-waste with organic kitchen waste
              </li>
            </ul>
          </div>
          <div className="overflow-hidden rounded-3xl border border-emerald-800 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=1000&q=80"
              alt="Sorting recyclables responsibly"
              className="h-80 w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Section 6A: Dhaka Service Coverage */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Dhaka Coverage
          </span>
          <h2 className="text-3xl font-bold text-slate-900 mt-1">
            Active Service Areas in Dhaka
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Our collection fleet operates daily across major Dhaka North and
            Dhaka South neighborhoods.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {areas.map((area) => (
            <div
              key={area._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-emerald-300 transition"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">{area.name}</h3>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                  {area.city}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500">{area.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6B: Circular Impact & CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 p-8 sm:p-12 text-white flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl shadow-emerald-900/10">
          <div className="space-y-3 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Ready to Schedule Your First Dhaka Pickup?
            </h2>
            <p className="text-sm sm:text-base text-emerald-50">
              Total Verified Collected: {stats.totalCollectedKg} kg • Total Recycled:{" "}
              {stats.totalRecycledKg} kg across our Dhaka recovery network.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={pickupHref}
              className="rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 px-6 py-3.5 text-sm font-bold shadow-sm transition"
            >
              Request Pickup Now
            </Link>
            <Link
              href="/waste-categories"
              className="rounded-xl border border-white/40 bg-emerald-700/40 hover:bg-emerald-700/60 text-white px-6 py-3.5 text-sm font-semibold transition"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
