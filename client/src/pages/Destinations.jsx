import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { EDITORIAL_DESTINATIONS } from "../assets/destinations";

const Destinations = () => {
  return (
    <div className="container-page py-16">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sunset">
          Editorial Showcase
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold text-ocean sm:text-5xl">
          Destinations Across India
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          From misty backwaters in Kerala to royal palaces in Rajasthan, pick a
          destination to explore matching live tour packages.
        </p>
      </div>

      <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {EDITORIAL_DESTINATIONS.map((dest) => (
          <article
            key={dest.name}
            className="group card-surface overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-hover"
          >
            <div className="relative h-60 overflow-hidden bg-sand-muted">
              <img
                src={dest.image}
                alt={dest.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ocean shadow-sm">
                {dest.category}
              </span>
            </div>

            <div className="p-6">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-sunset" />
                {dest.region}
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-ocean">
                {dest.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {dest.tagline}
              </p>

              <Link
                to={`/packages?search=${encodeURIComponent(dest.name.split(" ")[0])}`}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sunset hover:text-sunset-hover"
              >
                Explore packages
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default Destinations;
