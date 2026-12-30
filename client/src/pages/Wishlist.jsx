import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { wishlistService } from "../services/travelServices";
import PackageCard from "../components/packages/PackageCard";
import Button from "../components/common/Button";
import { EmptyState, ErrorState, Loader } from "../components/common/StateFeedback";

const Wishlist = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadWishlist = useCallback(async () => {
    try {
      setLoading(true);
      const res = await wishlistService.getAll();
      setPackages(res.data || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  return (
    <div className="container-page py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-sunset">
            <Heart className="h-3.5 w-3.5 fill-sunset" />
            Saved Collection
          </span>
          <h1 className="mt-2 font-display text-4xl font-bold text-ocean">
            My Wishlist
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your saved tour packages stored safely in MongoDB Atlas.
          </p>
        </div>
        <Link to="/packages">
          <Button variant="primary" size="sm">
            Explore More
          </Button>
        </Link>
      </div>

      <div className="mt-10">
        {loading ? (
          <Loader label="Loading your saved trips..." />
        ) : error ? (
          <ErrorState
            title="Could not load wishlist"
            message={error}
            action={
              <Button variant="outline" size="sm" onClick={loadWishlist}>
                Try Again
              </Button>
            }
          />
        ) : packages.length === 0 ? (
          <EmptyState
            title="No saved trips yet"
            message="Tap the heart icon on any tour package to save it for later."
            action={
              <Link to="/packages">
                <Button variant="accent" size="sm">
                  Browse Tour Packages
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg._id}
                pkg={pkg}
                onWishlistChange={loadWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
