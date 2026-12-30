import { Link } from "react-router-dom";
import {
  ArrowUp,
  ArrowUpRight,
  Clock,
  Compass,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Youtube,
} from "lucide-react";

const TRAVEL_STYLES = [
  { label: "Signature Picks", to: "/packages?featured=true" },
  { label: "Family Journeys", to: "/packages?category=Family" },
  { label: "Royal Heritage", to: "/packages?category=Heritage" },
  { label: "Himalayan Adventure", to: "/packages?category=Adventure" },
  { label: "Honeymoon Escapes", to: "/packages?category=Honeymoon" },
  { label: "Coastal Beaches", to: "/packages?category=Beach" },
  { label: "Hill Stations", to: "/packages?category=Hill+Station" },
];

const TOP_DESTINATIONS = [
  { label: "Kerala Backwaters", to: "/packages?search=Kerala" },
  { label: "Jaipur & Udaipur", to: "/packages?search=Jaipur" },
  { label: "Leh-Ladakh", to: "/packages?search=Ladakh" },
  { label: "Goa Coastline", to: "/packages?search=Goa" },
  { label: "Manali & Solang", to: "/packages?search=Manali" },
  { label: "Andaman Islands", to: "/packages?search=Andaman" },
];

const COMPANY_LINKS = [
  { label: "Home", to: "/" },
  { label: "Destinations", to: "/destinations" },
  { label: "Tour Packages", to: "/packages" },
  { label: "My Bookings", to: "/my-bookings" },
  { label: "My Profile", to: "/profile" },
  { label: "Custom Trip Inquiry", to: "/contact" },
];

const SOCIALS = [
  { label: "Instagram", icon: Instagram, href: "https://instagram.com" },
  { label: "YouTube", icon: Youtube, href: "https://youtube.com" },
  { label: "LinkedIn", icon: Linkedin, href: "https://linkedin.com" },
  { label: "Website", icon: Globe, href: "https://miraeko.com" },
];

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden bg-ocean-dark text-slate-300">
      {/* Subtle ambient glow accents */}
      <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-sunset/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-20 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />

      {/* Top Editorial Concierge Ribbon */}
      <div className="relative border-b border-white/10">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Private Travel Desk
            </span>
            <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              Ready to turn your travel wishlist into a real itinerary?
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-sunset px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sunset/20 transition hover:bg-sunset-hover"
            >
              Start a Trip Brief
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
            >
              Browse 36+ Packages
            </Link>
          </div>
        </div>
      </div>

      {/* Main Multi-Column Footer Grid */}
      <div className="container-page relative grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 xl:gap-10">
        {/* Brand & Miraeko Infotech Badge */}
        <div className="lg:col-span-3">
          <Link to="/" className="group inline-flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-amber-300 ring-1 ring-white/20">
              <Compass className="h-5 w-5 transition-transform duration-500 group-hover:rotate-45" />
            </div>
            <div>
              <span className="block font-display text-2xl font-bold leading-none text-white">
                Disney Yatra
              </span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-200/80">
                Curated Journeys
              </span>
            </div>
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
            Handcrafted domestic holidays across India with transparent INR
            pricing, day-by-day itineraries, pay-later pending bookings, and
            moderated traveler reviews.
          </p>

          {/* Miraeko Infotech Credit Card */}
          <div className="mt-6 max-w-sm rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300">
              Digital Craft &amp; Engineering
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              Miraeko Infotech
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Modern full-stack web platforms, UI/UX engineering &amp; scalable
              cloud products built for ambitious brands.
            </p>
          </div>

          {/* Social Links */}
          <div className="mt-6 flex items-center gap-2.5">
            {SOCIALS.map(({ label, icon: Icon, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-amber-300/40 hover:bg-sunset hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Travel Styles */}
        <div className="lg:col-span-2">
          <h4 className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
            Collections
          </h4>
          <ul className="mt-5 space-y-2.5 text-sm">
            {TRAVEL_STYLES.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className="text-slate-400 transition hover:translate-x-0.5 hover:text-white inline-block"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Destinations */}
        <div className="lg:col-span-2">
          <h4 className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
            Destinations
          </h4>
          <ul className="mt-5 space-y-2.5 text-sm">
            {TOP_DESTINATIONS.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className="text-slate-400 transition hover:translate-x-0.5 hover:text-white inline-block"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div className="lg:col-span-2">
          <h4 className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
            Explore
          </h4>
          <ul className="mt-5 space-y-2.5 text-sm">
            {COMPANY_LINKS.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className="inline-block text-slate-400 transition hover:translate-x-0.5 hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Concierge Contact Card */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
            <h4 className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
              Concierge Desk
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>Bengaluru &amp; Mumbai, India</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>Mon–Sat, 9 AM – 7 PM IST</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="tabular-nums">+91 90000 00000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="truncate">hello@disneyyatra.example</span>
              </li>
            </ul>

            <Link
              to="/contact"
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-300 hover:text-ocean-dark"
            >
              Request Custom Callback
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle Giant Editorial Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden border-t border-white/5 pt-4 text-center"
      >
        <span className="block font-display text-[13vw] font-bold leading-[0.82] tracking-tight text-white/[0.03] sm:text-[11vw]">
          Disney Yatra
        </span>
      </div>

      {/* Bottom Legal & Back-to-Top Bar */}
      <div className="relative border-t border-white/10 bg-black/20">
        <div className="container-page flex flex-col items-center justify-between gap-4 py-5 text-xs text-slate-400 md:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 md:justify-start">
            <span>© {new Date().getFullYear()} Disney Yatra. All rights reserved.</span>
            <span className="hidden text-white/20 md:inline">•</span>
            <span>
              Engineered by{" "}
              <strong className="font-semibold text-amber-300">
                Miraeko Infotech
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-medium tracking-wider text-slate-300 sm:inline-block">
              MERN Stack • MongoDB Atlas • JWT
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-amber-300/40 hover:bg-sunset"
            >
              Top
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
