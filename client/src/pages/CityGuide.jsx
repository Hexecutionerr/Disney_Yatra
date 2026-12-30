import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Compass,
  MapPin,
  Sparkles,
  Utensils,
} from "lucide-react";
import { CITY_GUIDES } from "../assets/cityGuides";
import Button from "../components/common/Button";

const CityGuide = () => {
  const { citySlug } = useParams();
  const city =
    CITY_GUIDES.find((c) => c.slug === String(citySlug).toLowerCase()) ||
    CITY_GUIDES[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [city.slug]);

  return (
    <div className="bg-sand">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-ocean-dark text-white">
        <img
          src={city.heroImage}
          alt={`${city.name}, ${city.state}`}
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ocean-dark/90 via-ocean-dark/55 to-ocean-dark/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/90 via-transparent to-ocean-dark/30" />

        <div className="container-page relative py-16 sm:py-24">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300 hover:text-amber-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <div className="mt-6 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {city.state} • {city.highlightLabel}
            </span>

            <h1 className="mt-5 font-display text-4xl font-bold leading-tight sm:text-6xl">
              {city.name}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              {city.tagline}
            </p>

            {/* Quick Facts Row */}
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="glass-dark inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium text-white">
                <Calendar className="h-4 w-4 text-amber-300" />
                Best Time: {city.bestTime}
              </span>
              <span className="glass-dark inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium text-white">
                <Clock className="h-4 w-4 text-amber-300" />
                Ideal Stay: {city.idealDuration}
              </span>
              <span className="glass-dark inline-flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-[11px] text-white/85">
                <MapPin className="h-4 w-4 text-amber-300" />
                {city.coordinates}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive City Switcher Bar */}
      <div className="border-b border-sand-border bg-white">
        <div className="container-page flex items-center gap-2.5 overflow-x-auto py-4">
          <span className="mr-2 shrink-0 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Switch City
          </span>
          {CITY_GUIDES.map((item) => {
            const active = item.slug === city.slug;
            return (
              <Link
                key={item.slug}
                to={`/explore/${item.slug}`}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-ocean text-white shadow-sm"
                    : "border border-sand-border bg-sand text-slate-700 hover:border-ocean hover:text-ocean"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Iconic Spots Grid */}
      <section className="container-page py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-sunset">
              Must-Visit Points
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ocean sm:text-4xl">
              Top Spots in {city.name}
            </h2>
          </div>
          <span className="text-sm font-medium text-slate-500">
            {city.spots.length} curated locations
          </span>
        </div>

        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {city.spots.map((spot, idx) => (
            <article
              key={spot.title}
              className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-sand-border bg-white shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:shadow-hover"
            >
              <div className="relative h-52 overflow-hidden bg-sand-muted">
                <img
                  src={spot.image}
                  alt={spot.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/65 via-transparent to-ocean-dark/20" />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ocean">
                  #{String(idx + 1).padStart(2, "0")}
                </span>
                <span className="absolute bottom-3 left-3.5 rounded-full bg-ocean-dark/60 px-2.5 py-1 text-[11px] font-medium text-amber-200 backdrop-blur-md">
                  {spot.bestFor}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-sunset" />
                  {spot.area}
                </span>
                <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-ocean">
                  {spot.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {spot.tip}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 1-Day Trail + Must-Try Food */}
      <section className="border-y border-sand-border bg-white py-20">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          {/* 1-Day Plan */}
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-sunset">
              Paced Perfectly
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ocean">
              The Ideal 1-Day {city.name} Trail
            </h2>

            <div className="mt-8 space-y-4">
              {city.oneDayTrail.map((step) => (
                <div
                  key={step.time}
                  className="flex items-start gap-4 rounded-2xl border border-sand-border bg-sand p-5"
                >
                  <div className="flex h-10 w-24 shrink-0 items-center justify-center rounded-xl bg-ocean text-xs font-semibold uppercase tracking-wider text-amber-300">
                    {step.time}
                  </div>
                  <p className="pt-1 text-sm leading-relaxed text-slate-700">
                    {step.plan}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Must-Try Local Food */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-[1.75rem] bg-ocean p-8 text-white shadow-soft">
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                  <Utensils className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold">
                  Must-Try Local Flavors
                </h3>
                <ul className="mt-5 space-y-3 text-sm text-slate-200">
                  {city.foodHighlights.map((food) => (
                    <li key={food} className="flex items-start gap-2.5">
                      <Compass className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                      <span>{food}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-3 border-t border-white/15 pt-6">
                <Link
                  to={`/packages?search=${encodeURIComponent(city.searchQuery)}`}
                  className="block"
                >
                  <Button variant="accent" size="lg" className="w-full">
                    View Related Packages
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/contact" className="block">
                  <Button
                    variant="outline"
                    size="md"
                    className="w-full border-white/25 bg-transparent text-white hover:bg-white/10"
                  >
                    Plan a Custom {city.name} Trip
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CityGuide;
