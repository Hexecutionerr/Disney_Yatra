import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Compass,
  IndianRupee,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import {
  EDITORIAL_DESTINATIONS,
  HERO_SLIDES,
  PACKAGE_CATEGORIES,
} from "../assets/destinations";
import { CITY_GUIDES } from "../assets/cityGuides";
import { packageService } from "../services/travelServices";
import PackageCard from "../components/packages/PackageCard";
import Button from "../components/common/Button";
import { EmptyState, ErrorState, Loader } from "../components/common/StateFeedback";

const BUDGET_OPTIONS = [
  { label: "Any Budget", min: "", max: "" },
  { label: "Under ₹15,000", min: "", max: "15000" },
  { label: "₹15,000 – ₹25,000", min: "15000", max: "25000" },
  { label: "₹25,000+", min: "25000", max: "" },
];

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Choose Your Escape",
    description:
      "Filter handcrafted itineraries by region, travel style, duration, and clear INR budget — zero hidden markups.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Reserve Without Risk",
    description:
      "Submit a Pay-Later booking request in seconds. Totals are calculated securely on the server with a price snapshot.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Travel & Share Stories",
    description:
      "Once your journey completes, share moderated reviews that help fellow travelers pick unforgettable experiences.",
    icon: ShieldCheck,
  },
];

const Home = () => {
  const navigate = useNavigate();

  // Interactive Hero Slider
  const [activeSlide, setActiveSlide] = useState(0);
  const currentSlide = HERO_SLIDES[activeSlide];

  // Multi-field Trip Finder
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [budgetIndex, setBudgetIndex] = useState(0);

  // Live Packages Section with Interactive Category Tabs
  const [packageTab, setPackageTab] = useState("featured");
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const loadPackages = async () => {
      try {
        setLoading(true);
        const params =
          packageTab === "featured"
            ? { featured: true, limit: 6 }
            : { category: packageTab, limit: 6 };
        const res = await packageService.getAll(params);
        if (active) {
          setPackages(res.data?.packages || []);
          setError(null);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadPackages();
    return () => {
      active = false;
    };
  }, [packageTab]);

  const handleTripSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set("search", searchTerm.trim());
    if (selectedCategory) params.set("category", selectedCategory);
    const budget = BUDGET_OPTIONS[budgetIndex];
    if (budget?.min) params.set("minPrice", budget.min);
    if (budget?.max) params.set("maxPrice", budget.max);
    const qs = params.toString();
    navigate(qs ? `/packages?${qs}` : "/packages");
  };

  return (
    <div className="bg-sand">
      {/* ============================================================
          1. FULL-VIEWPORT EDITORIAL CINEMATIC HERO
      ============================================================ */}
      <section className="relative flex min-h-[92vh] flex-col justify-between overflow-hidden bg-ocean-dark pt-24">
        {/* Vibrant Cross-Fading Background Imagery */}
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === activeSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={slide.image}
              alt={slide.location}
              className={`h-full w-full object-cover ${
                idx === activeSlide ? "animate-ken-burns" : ""
              }`}
            />
          </div>
        ))}

        {/* Precision directional gradient — keeps photo vivid on right & center */}
        <div className="absolute inset-0 bg-gradient-to-r from-ocean-dark/85 via-ocean-dark/45 to-ocean-dark/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/85 via-transparent to-ocean-dark/45" />

        {/* Main Hero Content */}
        <div className="container-page relative z-10 my-auto py-14 sm:py-20">
          <div className="grid items-end gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8 animate-fade-in-up" key={currentSlide.id}>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                {currentSlide.eyebrow}
              </div>

              <h1 className="mt-6 font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-[4.5rem]">
                {currentSlide.headlineStart}{" "}
                <span className="italic font-medium text-amber-300">
                  {currentSlide.headlineAccent}
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
                {currentSlide.subtitle}
              </p>
            </div>

            {/* Right-side Floating Destination Indicator */}
            <div className="hidden lg:col-span-4 lg:flex lg:justify-end">
              <div className="glass-dark w-72 rounded-2xl p-5 text-white shadow-2xl">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300">
                  <span>Now Showing</span>
                  <span>
                    0{activeSlide + 1} / 0{HERO_SLIDES.length}
                  </span>
                </div>
                <p className="mt-2 font-display text-xl font-semibold">
                  {currentSlide.location}
                </p>
                <p className="mt-1 font-mono text-[11px] text-white/60">
                  {currentSlide.coordinates}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3">
                  <div className="flex gap-1.5">
                    {HERO_SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`Show ${s.location}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === activeSlide
                            ? "w-8 bg-amber-400"
                            : "w-2 bg-white/35 hover:bg-white/65"
                        }`}
                      />
                    ))}
                  </div>
                  <Link
                    to={`/packages?search=${encodeURIComponent(currentSlide.query)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200"
                  >
                    Explore <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Multi-Field Glassmorphic Trip Finder */}
          <form
            onSubmit={handleTripSearch}
            className="glass-light mt-10 grid gap-3 rounded-2xl p-3 shadow-2xl sm:grid-cols-2 lg:grid-cols-12 lg:items-center lg:gap-0 lg:divide-x lg:divide-slate-200/80 lg:rounded-[1.25rem]"
          >
            {/* Destination */}
            <div className="flex items-center gap-3 px-4 py-2 lg:col-span-4">
              <Search className="h-4 w-4 shrink-0 text-sunset" />
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="hero-search"
                  className="block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400"
                >
                  Destination
                </label>
                <input
                  id="hero-search"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Kerala, Jaipur, Ladakh..."
                  className="w-full bg-transparent text-sm font-medium text-ocean placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Category */}
            <div className="flex items-center gap-3 px-4 py-2 lg:col-span-3">
              <Compass className="h-4 w-4 shrink-0 text-sunset" />
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="hero-category"
                  className="block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400"
                >
                  Travel Style
                </label>
                <select
                  id="hero-category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-ocean focus:outline-none"
                >
                  <option value="">All Styles</option>
                  {PACKAGE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Budget */}
            <div className="flex items-center gap-3 px-4 py-2 lg:col-span-3">
              <IndianRupee className="h-4 w-4 shrink-0 text-sunset" />
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="hero-budget"
                  className="block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400"
                >
                  Per Person Budget
                </label>
                <select
                  id="hero-budget"
                  value={budgetIndex}
                  onChange={(e) => setBudgetIndex(Number(e.target.value))}
                  className="w-full bg-transparent text-sm font-medium text-ocean focus:outline-none"
                >
                  {BUDGET_OPTIONS.map((opt, idx) => (
                    <option key={opt.label} value={idx}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* CTA */}
            <div className="lg:col-span-2 lg:pl-3">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full bg-ocean hover:bg-sunset"
              >
                Explore
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>

        {/* Bottom Glass Trust Strip */}
        <div className="relative z-10 border-t border-white/15 bg-ocean-dark/40 backdrop-blur-md">
          <div className="container-page grid grid-cols-2 gap-4 py-4 text-white sm:grid-cols-4">
            {[
              { value: "6+", label: "Curated Regions" },
              { value: "INR ₹", label: "Transparent Pricing" },
              { value: "Pay Later", label: "Zero-Risk Requests" },
              { value: "Verified", label: "Moderated Reviews" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <div>
                  <span className="block font-sans text-base font-bold leading-none tracking-tight tabular-nums sm:text-lg">
                    {item.value}
                  </span>
                  <span className="text-[11px] text-white/70">{item.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          2. LIVE CURATED PACKAGES WITH INTERACTIVE CATEGORY TABS
      ============================================================ */}
      <section className="container-page py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-sunset">
              Handpicked Collection
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ocean sm:text-5xl">
              Signature Tour Packages
            </h2>
          </div>

          <Link
            to="/packages"
            className="inline-flex items-center gap-2 border-b border-ocean/30 pb-1 text-sm font-semibold text-ocean transition hover:border-sunset hover:text-sunset"
          >
            View Complete Catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setPackageTab("featured")}
            className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all ${
              packageTab === "featured"
                ? "bg-ocean text-white shadow-sm"
                : "border border-sand-border bg-white text-slate-600 hover:border-ocean hover:text-ocean"
            }`}
          >
            Signature Picks
          </button>
          {PACKAGE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setPackageTab(cat)}
              className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all ${
                packageTab === cat
                  ? "bg-ocean text-white shadow-sm"
                  : "border border-sand-border bg-white text-slate-600 hover:border-ocean hover:text-ocean"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-10">
          {loading ? (
            <Loader label="Curating live packages from our catalog..." />
          ) : error ? (
            <ErrorState
              title="Live packages unavailable"
              message={error}
              action={
                <Link to="/destinations">
                  <Button variant="outline" size="sm">
                    Browse Destinations
                  </Button>
                </Link>
              }
            />
          ) : packages.length === 0 ? (
            <EmptyState
              title={`No ${packageTab === "featured" ? "featured" : packageTab} packages yet`}
              message="Try another travel style or seed sample packages in MongoDB Atlas."
              action={
                <button
                  type="button"
                  onClick={() => setPackageTab("featured")}
                  className="rounded-xl bg-ocean px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sunset"
                >
                  Show Signature Picks
                </button>
              }
            />
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          3. ASYMMETRIC MAGAZINE BENTO GRID — DESTINATIONS
      ============================================================ */}
      <section className="border-y border-sand-border bg-white py-24">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.24em] text-sunset">
                Explore by Landscape
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-ocean sm:text-5xl">
                Iconic Destinations
              </h2>
            </div>
            <Link
              to="/destinations"
              className="inline-flex items-center gap-2 text-sm font-semibold text-ocean transition hover:text-sunset"
            >
              All 6 Regions
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            {/* Large Hero Bento Card */}
            {EDITORIAL_DESTINATIONS[0] && (
              <Link
                to={`/packages?search=${encodeURIComponent(
                  EDITORIAL_DESTINATIONS[0].name.split(" ")[0]
                )}`}
                className="group relative min-h-[420px] overflow-hidden rounded-[1.75rem] shadow-card lg:col-span-7 lg:row-span-2 lg:min-h-[540px]"
              >
                <img
                  src={EDITORIAL_DESTINATIONS[0].image}
                  alt={EDITORIAL_DESTINATIONS[0].name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/90 via-ocean-dark/25 to-transparent" />
                <div className="absolute left-6 top-6 rounded-full bg-white/90 px-3.5 py-1 text-[11px] font-semibold text-ocean backdrop-blur-sm">
                  {EDITORIAL_DESTINATIONS[0].category}
                </div>
                <div className="absolute inset-x-0 bottom-0 p-8 text-white">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                    <MapPin className="h-3.5 w-3.5" />
                    {EDITORIAL_DESTINATIONS[0].region}
                  </span>
                  <h3 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
                    {EDITORIAL_DESTINATIONS[0].name}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">
                    {EDITORIAL_DESTINATIONS[0].tagline}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
                    Discover Itineraries
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            )}

            {/* Right Stacked Bento Cards */}
            {EDITORIAL_DESTINATIONS.slice(1, 3).map((dest) => (
              <Link
                key={dest.name}
                to={`/packages?search=${encodeURIComponent(dest.name.split(" ")[0])}`}
                className="group relative min-h-[258px] overflow-hidden rounded-[1.75rem] shadow-card lg:col-span-5"
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/88 via-ocean-dark/25 to-transparent" />
                <div className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-ocean backdrop-blur-sm">
                  {dest.category}
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
                    <MapPin className="h-3 w-3" />
                    {dest.region}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold">{dest.name}</h3>
                  <p className="mt-1 text-xs text-white/80 line-clamp-1">{dest.tagline}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Bottom Trio */}
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {EDITORIAL_DESTINATIONS.slice(3, 6).map((dest) => (
              <Link
                key={dest.name}
                to={`/packages?search=${encodeURIComponent(dest.name.split(" ")[0])}`}
                className="group relative h-64 overflow-hidden rounded-[1.5rem] shadow-card"
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/85 via-ocean-dark/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
                    {dest.region}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold">{dest.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          3.5. CITY & STATE SPOTLIGHTS (MUMBAI FEATURED!)
      ============================================================ */}
      <section className="container-page py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-sunset">
              City &amp; State Spotlights
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ocean sm:text-5xl">
              Explore by Iconic City
            </h2>
          </div>
          <Link
            to="/explore/mumbai"
            className="inline-flex items-center gap-2 text-sm font-semibold text-ocean transition hover:text-sunset"
          >
            Open Mumbai Guide
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CITY_GUIDES.map((city, idx) => (
            <Link
              key={city.slug}
              to={`/explore/${city.slug}`}
              className={`group relative overflow-hidden rounded-[1.5rem] shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-hover ${
                idx === 0 ? "min-h-[300px] md:col-span-2 lg:col-span-2" : "min-h-[300px]"
              }`}
            >
              <img
                src={city.heroImage}
                alt={`${city.name}, ${city.state}`}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/90 via-ocean-dark/30 to-transparent" />
              <div className="absolute left-5 top-5 flex items-center gap-2">
                <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-ocean">
                  {city.state}
                </span>
                {idx === 0 && (
                  <span className="rounded-full bg-sunset px-3 py-1 text-[11px] font-semibold text-white">
                    Featured • 8 Spots
                  </span>
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <span className="font-mono text-[11px] text-amber-300">
                  {city.coordinates}
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                  {city.name}
                </h3>
                <p className="mt-1.5 max-w-lg text-sm text-white/85 line-clamp-2">
                  {city.tagline}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
                  Explore Guide
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ============================================================
          4. SIGNATURE 3-STEP EXPERIENCE (DEEP OCEAN BAND)
      ============================================================ */}
      <section className="relative overflow-hidden bg-ocean py-24 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sunset/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="container-page relative">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300">
              The Disney Yatra Way
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">
              Effortless planning from first click to homecoming.
            </h2>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {JOURNEY_STEPS.map(({ step, title, description, icon: Icon }) => (
              <div
                key={step}
                className="relative border-t border-white/20 pt-8 transition-colors hover:border-amber-300"
              >
                <div className="flex items-center justify-between">
                  <span className="font-sans text-4xl font-bold tracking-tight text-white/20 tabular-nums">
                    {step}
                  </span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="mt-6 font-display text-2xl font-semibold text-white">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          5. ASYMMETRIC BESPOKE INQUIRY CTA
      ============================================================ */}
      <section className="container-page py-24">
        <div className="grid overflow-hidden rounded-[2rem] border border-sand-border bg-white shadow-soft lg:grid-cols-12">
          <div className="relative min-h-[280px] lg:col-span-6">
            <img
              src="https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?auto=format&fit=crop&w=1400&q=85"
              alt="Private tropical escape at golden hour"
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/60 via-transparent to-transparent" />
            <div className="glass-dark absolute bottom-6 left-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              Tailored for Families, Couples &amp; Groups
            </div>
          </div>

          <div className="flex flex-col justify-center p-8 sm:p-14 lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-sunset">
              Bespoke Concierge
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-ocean sm:text-4xl">
              Have a dream itinerary in mind?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Tell us your preferred dates, group size, and travel style. Our
              travel desk will craft a personalized day-by-day plan with clear
              INR pricing — no obligation required.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/contact">
                <Button variant="accent" size="lg">
                  Plan Custom Trip
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/packages">
                <Button variant="outline" size="lg">
                  Explore Packages
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
