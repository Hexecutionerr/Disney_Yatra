import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Clock, MapPin, Star, Users, X } from "lucide-react";
import { packageService } from "../services/travelServices";
import BookingForm from "../components/bookings/BookingForm";
import ReviewSection from "../components/reviews/ReviewSection";
import Button from "../components/common/Button";
import { ErrorState, Loader } from "../components/common/StateFeedback";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80";

const PackageDetails = () => {
  const { slug } = useParams();
  const [pkg, setPkg] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReviews = useCallback(async (packageId) => {
    try {
      const revRes = await packageService.getReviews(packageId);
      setReviews(revRes.data || []);
    } catch {
      // Keep reviews empty on secondary failure without crashing details page
    }
  }, []);

  useEffect(() => {
    let active = true;
    const loadPackage = async () => {
      try {
        setLoading(true);
        const pkgRes = await packageService.getBySlugOrId(slug);
        if (!active) return;
        const found = pkgRes.data;
        setPkg(found);
        setError(null);

        if (found?._id) {
          await loadReviews(found._id);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadPackage();
    return () => {
      active = false;
    };
  }, [slug, loadReviews]);

  if (loading) {
    return (
      <div className="container-page py-20">
        <Loader label="Loading package details..." />
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="container-page py-20">
        <ErrorState
          title="Package unavailable"
          message={error || "We could not find this tour package."}
          action={
            <Link to="/packages">
              <Button variant="primary" size="sm">
                <ArrowLeft className="h-4 w-4" />
                Back to Packages
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <Link
        to="/packages"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-ocean"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Tour Packages
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-sand-border bg-sand-muted shadow-card">
            <img
              src={pkg.images?.[0] || FALLBACK_IMAGE}
              alt={pkg.title}
              className="h-80 w-full object-cover sm:h-[420px]"
            />
          </div>

          <div className="mt-8">
            <span className="inline-block rounded-full bg-sunset-soft px-3 py-1 text-xs font-semibold text-sunset">
              {pkg.category}
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-ocean sm:text-4xl">
              {pkg.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-sunset" />
                {pkg.destination}, {pkg.country}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-ocean" />
                {pkg.durationDays} Days
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-ocean" />
                Max {pkg.maxGroupSize} travelers
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-sunset text-sunset" />
                <strong className="text-ocean">
                  {pkg.averageRating ? pkg.averageRating.toFixed(1) : "New"}
                </strong>
                ({pkg.reviewCount || 0})
              </span>
            </div>

            <p className="mt-6 text-base leading-relaxed text-slate-700">
              {pkg.description}
            </p>
          </div>

          {/* Itinerary */}
          {pkg.itinerary?.length > 0 && (
            <section className="mt-12">
              <h2 className="font-display text-2xl font-bold text-ocean">
                Day-by-Day Itinerary
              </h2>
              <div className="mt-5 space-y-4">
                {pkg.itinerary.map((day) => (
                  <div key={day.dayNumber} className="card-surface p-5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-sunset">
                      Day {day.dayNumber}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-semibold text-ocean">
                      {day.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {day.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Inclusions & Exclusions */}
          {(pkg.inclusions?.length > 0 || pkg.exclusions?.length > 0) && (
            <section className="mt-12 grid gap-6 sm:grid-cols-2">
              {pkg.inclusions?.length > 0 && (
                <div className="card-surface p-6">
                  <h3 className="font-display text-xl font-semibold text-ocean">
                    Inclusions
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                    {pkg.inclusions.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {pkg.exclusions?.length > 0 && (
                <div className="card-surface p-6">
                  <h3 className="font-display text-xl font-semibold text-ocean">
                    Exclusions
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                    {pkg.exclusions.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <X className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          <ReviewSection
            packageId={pkg._id}
            reviews={reviews}
            onReviewsChanged={() => loadReviews(pkg._id)}
          />
        </div>

        {/* Sticky Interactive Booking Form */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <BookingForm pkg={pkg} />
        </aside>
      </div>
    </div>
  );
};

export default PackageDetails;
