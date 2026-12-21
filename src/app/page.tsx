"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Leaf,
  MapPin,
  Recycle,
  Scale,
  ShieldCheck,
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
    num: "01",
    title: "Verified Dhaka Collectors",
    desc: "Trained, background-checked operators serving residential & commercial zones across DNCC and DSCC.",
    icon: ShieldCheck,
  },
  {
    num: "02",
    title: "Transparent Per-KG Pricing",
    desc: "No guesswork. Final fees are computed strictly from actual weighed quantities at your doorstep.",
    icon: Scale,
  },
  {
    num: "03",
    title: "Secure SSLCommerz Payments",
    desc: "Pay seamlessly using bKash, Nagad, cards, or net banking with instant server-side verification.",
    icon: CreditCard,
  },
  {
    num: "04",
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
    <div className="overflow-x-hidden bg-[#F5F2EB] text-[#111C18]">
      {/* Section 1: Asymmetric Editorial Civic Hero */}
      <section className="border-b border-[#DDD8CE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DDD8CE] bg-white px-3.5 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-[#133A2A]">
                <span className="h-2 w-2 rounded-full bg-[#C4552D]" />
                Dhaka North &amp; South Civic Recovery
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-[#111C18] leading-[1.08]">
                Doorstep Waste Collection,{" "}
                <span className="text-[#133A2A] underline decoration-[#C4552D]/60 decoration-2 underline-offset-8">
                  Weighed &amp; Routed
                </span>{" "}
                for Dhaka.
              </h1>

              <p className="text-base sm:text-lg text-[#4A5550] max-w-xl leading-relaxed">
                Schedule household or commercial pickups in minutes. Verified
                local operators weigh each stream transparently at your gate and
                route recyclables to Dhaka&apos;s recovery hubs.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href={pickupHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#133A2A] hover:bg-[#0E2B1F] text-[#F5F2EB] font-semibold px-6 py-3.5 text-sm transition"
                >
                  Request Waste Pickup
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#C9C3B8] bg-white hover:border-[#133A2A] text-[#111C18] font-semibold px-6 py-3.5 text-sm transition"
                >
                  Explore Services
                </Link>
              </div>

              {/* Anchored Telemetry Strip */}
              <div className="grid grid-cols-3 gap-4 pt-6 mt-4 border-t border-[#DDD8CE]">
                <div>
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-[#133A2A]">
                    {stats.activeAreas}+
                  </p>
                  <p className="text-xs font-medium text-[#5C6762] mt-0.5">
                    Dhaka Zones
                  </p>
                </div>
                <div className="border-l border-[#DDD8CE] pl-4">
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-[#133A2A]">
                    {stats.activeCategories}
                  </p>
                  <p className="text-xs font-medium text-[#5C6762] mt-0.5">
                    Waste Streams
                  </p>
                </div>
                <div className="border-l border-[#DDD8CE] pl-4">
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-[#C4552D]">
                    {stats.totalRecycledKg} kg
                  </p>
                  <p className="text-xs font-medium text-[#5C6762] mt-0.5">
                    Verified Recycled
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Framed Architectural Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="rounded-2xl border border-[#DDD8CE] bg-white p-2.5 shadow-sm">
                <div className="overflow-hidden rounded-xl bg-[#EAE6DC]">
                  <img
                    src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80"
                    alt="DhakaClean Smart Waste Collection and Recycling"
                    className="h-[340px] sm:h-[410px] w-full object-cover"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between rounded-xl bg-[#133A2A] px-4 py-3 text-[#F5F2EB]">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-[#E38B67] shrink-0" />
                    <span className="text-xs font-medium">
                      DNCC &amp; DSCC Doorstep Fleet
                    </span>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#B8CEC4]">
                    Live Weighing
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 2: Accepted Materials Pricing Matrix */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#DDD8CE] mb-10">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C4552D]">
              Accepted Materials
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-[#111C18] mt-1.5">
              Waste Categories We Collect
            </h2>
            <p className="text-sm text-[#4A5550] mt-2 max-w-2xl">
              Live categories managed directly by our Dhaka operations team with
              transparent per-kilogram collection pricing.
            </p>
          </div>
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9C3B8] bg-white px-4 py-2 text-xs font-semibold text-[#133A2A] hover:border-[#133A2A] transition shrink-0"
          >
            View All Categories
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C9C3B8] bg-white p-10 text-center text-sm text-[#5C6762]">
            Active waste categories will appear here once the backend is connected.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.slice(0, 6).map((cat, i) => (
              <motion.div
                key={cat._id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                className="group flex flex-col rounded-2xl border border-[#DDD8CE] bg-white overflow-hidden hover:border-[#133A2A] transition"
              >
                <div className="relative h-48 w-full overflow-hidden bg-[#EAE6DC]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover group-hover:scale-103 transition duration-300"
                  />
                  <span className="absolute top-3 right-3 rounded-lg bg-[#111C18]/90 px-2.5 py-1 font-mono text-xs font-bold text-[#F5F2EB]">
                    ৳{cat.pricePerKg}/kg
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-bold text-[#111C18]">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4A5550] line-clamp-2 flex-1">
                    {cat.description}
                  </p>
                  <div className="mt-5 pt-3.5 border-t border-[#ECE8DF] flex items-center justify-between">
                    <Link
                      href={`/waste-categories?selected=${cat.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#133A2A] hover:text-[#C4552D] transition"
                    >
                      Material Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={pickupHref}
                      className="text-xs font-semibold text-[#5C6762] hover:text-[#111C18] transition"
                    >
                      Schedule →
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: How It Works — Deep Pine Horizontal Rail */}
      <section className="bg-[#133A2A] text-[#F5F2EB] py-20 border-y border-[#0E2B1F]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-white/15">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#E38B67]">
                5-Step Workflow
              </span>
              <h2 className="text-3xl font-bold tracking-tight mt-1.5">
                How DhakaClean Works
              </h2>
            </div>
            <p className="text-sm text-[#B8CEC4] max-w-md">
              From doorstep scheduling to verified weighing and certified
              recovery—every step is tracked.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-white/15 pt-8">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="py-5 sm:py-0 sm:px-5 first:pl-0 last:pr-0 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#E38B67] tracking-wider">
                      STEP {s.step}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[#F5F2EB]">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{s.title}</h3>
                    <p className="mt-1.5 text-xs text-[#B8CEC4] leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Why DhakaClean + Recycling Awareness (Asymmetric Split) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 border-b border-[#DDD8CE]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Sticky Column: Recycling Awareness */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C4552D]">
                Why DhakaClean
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-[#111C18] mt-1.5 leading-tight">
                Built for Modern Dhaka Households &amp; Businesses
              </h2>
              <p className="mt-3 text-sm text-[#4A5550] leading-relaxed">
                Dhaka generates over 6,500 tons of solid waste daily. Separating
                dry plastics, paper, metal, and e-waste at home keeps Matuail
                and Aminbazar cleaner and gives materials a second life.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DDD8CE] bg-white p-3">
              <div className="overflow-hidden rounded-xl">
                <img
                  src="https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=1000&q=80"
                  alt="Sorting recyclables responsibly"
                  className="h-56 w-full object-cover"
                />
              </div>
              <ul className="mt-4 space-y-2.5 px-2 pb-2 text-xs text-[#33403A]">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#133A2A] shrink-0" />
                  Rinse PET bottles &amp; food containers before bagging
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#133A2A] shrink-0" />
                  Keep cardboard &amp; office paper dry for 100% pulp recovery
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#133A2A] shrink-0" />
                  Never mix batteries or e-waste with organic kitchen waste
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Stacked Editorial Rows */}
          <div className="lg:col-span-7 rounded-2xl border border-[#DDD8CE] bg-white divide-y divide-[#ECE8DF]">
            {benefits.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 sm:p-7 flex items-start gap-5 hover:bg-[#FAF9F6] transition"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DDD8CE] bg-[#F5F2EB] text-[#133A2A]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#C4552D]">
                        {item.num}
                      </span>
                      <h3 className="text-base font-bold text-[#111C18]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-sm text-[#4A5550] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Dhaka Service Coverage Directory */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C4552D]">
              Dhaka Coverage
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-[#111C18]">
              Active Service Areas
            </h2>
            <p className="text-sm text-[#4A5550] leading-relaxed">
              Our collection fleet operates daily across major Dhaka North
              (DNCC) and Dhaka South (DSCC) neighborhoods.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-2 rounded-lg border border-[#DDD8CE] bg-white px-3 py-1.5 font-mono text-xs font-semibold text-[#133A2A]">
                <MapPin className="h-3.5 w-3.5 text-[#C4552D]" />
                {areas.length || stats.activeAreas} Active Zones
              </span>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {areas.map((area) => (
              <div
                key={area._id}
                className="rounded-xl border border-[#DDD8CE] bg-white p-4 hover:border-[#133A2A] transition flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-[#111C18]">{area.name}</h3>
                  <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#F5F2EB] text-[#133A2A] border border-[#DDD8CE]">
                    {area.city}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#5C6762] leading-relaxed">
                  {area.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Grounded Editorial CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-2xl border-2 border-[#133A2A] bg-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2.5 max-w-xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C4552D]">
              Start Recycling Today
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111C18]">
              Ready to Schedule Your First Dhaka Pickup?
            </h2>
            <p className="text-sm text-[#4A5550]">
              Total Verified Collected:{" "}
              <span className="font-mono font-semibold text-[#133A2A]">
                {stats.totalCollectedKg} kg
              </span>{" "}
              • Total Recycled:{" "}
              <span className="font-mono font-semibold text-[#C4552D]">
                {stats.totalRecycledKg} kg
              </span>{" "}
              across our Dhaka recovery network.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href={pickupHref}
              className="inline-flex items-center gap-2 rounded-xl bg-[#133A2A] hover:bg-[#0E2B1F] text-[#F5F2EB] px-6 py-3.5 text-sm font-semibold transition"
            >
              Request Pickup Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/waste-categories"
              className="rounded-xl border border-[#C9C3B8] hover:border-[#133A2A] bg-[#F5F2EB] text-[#111C18] px-6 py-3.5 text-sm font-semibold transition"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
