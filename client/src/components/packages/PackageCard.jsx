import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Clock, Heart, MapPin, Star } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { formatINR } from "../../utils/formatters";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80";

const PackageCard = ({ pkg, onWishlistChange }) => {
  const imageUrl = pkg.images?.[0] || FALLBACK_IMAGE;
  const { isAuthenticated, isSaved, toggleWishlist } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const saved = isSaved(pkg._id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    try {
      setSaving(true);
      await toggleWishlist(pkg._id);
      if (onWishlistChange) onWishlistChange();
    } catch {
      // Keep UI responsive without crashing card
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-sand-border bg-white shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:shadow-hover">
      <Link
        to={`/packages/${pkg.slug || pkg._id}`}
        className="relative block h-64 overflow-hidden bg-sand-muted"
      >
        <img
          src={imageUrl}
          alt={pkg.title}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/65 via-transparent to-ocean-dark/20" />

        {/* Top badges */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold tracking-wide text-ocean shadow-sm backdrop-blur-sm">
              {pkg.category}
            </span>
            {pkg.isFeatured && (
              <span className="rounded-full bg-sunset px-3 py-1 text-[11px] font-semibold tracking-wide text-white shadow-sm">
                Signature
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleWishlist}
            disabled={saving}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 hover:scale-110 ${
              saved
                ? "bg-white text-rose-500 shadow-md"
                : "bg-ocean-dark/45 text-white hover:bg-white hover:text-rose-500"
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? "fill-rose-500" : ""}`} />
          </button>
        </div>

        {/* Bottom-inside image metadata */}
        <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between text-xs font-medium text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-ocean-dark/55 px-2.5 py-1 backdrop-blur-md">
            <Clock className="h-3.5 w-3.5 text-amber-300" />
            {pkg.durationDays} Days
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-ocean-dark/55 px-2.5 py-1 backdrop-blur-md">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {pkg.averageRating ? pkg.averageRating.toFixed(1) : "New"}
            {pkg.reviewCount > 0 && (
              <span className="text-white/75">({pkg.reviewCount})</span>
            )}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <MapPin className="h-3.5 w-3.5 text-sunset" />
          {pkg.destination}
        </span>

        <Link to={`/packages/${pkg.slug || pkg._id}`}>
          <h3 className="mt-2 font-display text-[1.25rem] font-semibold leading-snug text-ocean transition-colors group-hover:text-sunset line-clamp-2">
            {pkg.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm leading-relaxed text-slate-500 line-clamp-2">
          {pkg.description}
        </p>

        <div className="mt-auto flex items-end justify-between border-t border-sand-border pt-5 mt-5">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Starting from
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-sans text-2xl font-bold tracking-tight text-ocean tabular-nums">
                {formatINR(pkg.pricePerPerson)}
              </span>
              <span className="text-xs font-medium text-slate-400">/ guest</span>
            </div>
          </div>

          <Link
            to={`/packages/${pkg.slug || pkg._id}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-ocean text-white transition-all duration-300 group-hover:scale-105 group-hover:bg-sunset"
            aria-label={`View ${pkg.title}`}
          >
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PackageCard;
