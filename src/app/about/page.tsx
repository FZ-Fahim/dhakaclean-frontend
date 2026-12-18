import Link from "next/link";
import { Leaf, Recycle, ShieldCheck, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-emerald-950 to-teal-900 text-white py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            About DhakaClean
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Reimagining Waste Management for a Sustainable Dhaka
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/85 max-w-2xl mx-auto">
            DhakaClean connects households, offices, verified field operators,
            and local recycling centers in one transparent digital ecosystem.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900">Our Mission</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every day, Dhaka produces thousands of tons of recyclable plastic,
              paper, metal, and e-waste that end up mixed in landfills. Our
              mission is to make doorstep waste separation effortless for Dhaka
              residents while creating accountable, traceable recycling pathways.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              From scheduling a pickup in Gulshan, Dhanmondi, Mirpur, or Uttara
              to weighing waste on-site and verifying recycling at partner hubs
              in Tejgaon and Matuail, every step is logged and visible.
            </p>
          </div>
          <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=900&q=80"
              alt="Clean green city initiative"
              className="h-72 w-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Users,
              title: "3-Role Accountability",
              desc: "Dedicated portals for Customers, Operators, and Admins.",
            },
            {
              icon: ShieldCheck,
              title: "Verified Weighing",
              desc: "Fair BDT/kg rates computed strictly from actual collected weights.",
            },
            {
              icon: Recycle,
              title: "Circular Sorting",
              desc: "Every collected item is split into recyclable and non-recyclable streams.",
            },
            {
              icon: Leaf,
              title: "Cleaner Neighborhoods",
              desc: "Reducing landfill overflow across Dhaka North and South.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 p-5 bg-slate-50/50"
              >
                <Icon className="h-6 w-6 text-emerald-600 mb-3" />
                <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 text-sm font-semibold transition"
          >
            Explore Accepted Waste Categories
          </Link>
        </div>
      </section>
    </div>
  );
}
