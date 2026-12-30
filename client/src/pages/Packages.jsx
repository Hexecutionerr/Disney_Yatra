import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import { packageService } from "../services/travelServices";
import { PACKAGE_CATEGORIES } from "../assets/destinations";
import PackageCard from "../components/packages/PackageCard";
import Button from "../components/common/Button";
import { EmptyState, ErrorState, Loader } from "../components/common/StateFeedback";

const Packages = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page") || 1);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    let active = true;
    const fetchPackages = async () => {
      try {
        setLoading(true);
        const params = { page, limit: 9, sort };
        if (search) params.search = search;
        if (category) params.category = category;

        const res = await packageService.getAll(params);
        if (active) {
          setPackages(res.data?.packages || []);
          setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0 });
          setError(null);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchPackages();
    return () => {
      active = false;
    };
  }, [search, category, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.set("page", "1");
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam("search", searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  return (
    <div className="container-page py-16">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sunset">
          Live Catalog
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold text-ocean sm:text-5xl">
          Tour Packages
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Browse packages fetched directly from the Disney Yatra API. All prices
          are displayed in INR (₹) per person.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="card-surface mt-8 p-5">
        <form
          onSubmit={handleSearchSubmit}
          className="grid gap-4 md:grid-cols-12 md:items-center"
        >
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, destination, or country..."
              className="w-full rounded-xl border border-sand-border bg-white py-2.5 pl-10 pr-4 text-sm focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => updateParam("category", e.target.value)}
              className="w-full rounded-xl border border-sand-border bg-white px-4 py-2.5 text-sm focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
            >
              <option value="">All Categories</option>
              {PACKAGE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => updateParam("sort", e.target.value)}
              className="w-full rounded-xl border border-sand-border bg-white px-4 py-2.5 text-sm focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Top Rated</option>
            </select>
          </div>

          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" variant="primary" size="md" className="flex-1">
              <SlidersHorizontal className="h-4 w-4" />
              Apply
            </Button>
          </div>
        </form>
      </div>

      {/* Results */}
      <div className="mt-10">
        {loading ? (
          <Loader label="Fetching tour packages from API..." />
        ) : error ? (
          <ErrorState
            title="Could not load packages"
            message={error}
            action={
              <Button variant="outline" size="sm" onClick={() => updateParam("page", "1")}>
                Try Again
              </Button>
            }
          />
        ) : packages.length === 0 ? (
          <EmptyState
            title="No packages found"
            message="Try adjusting your filters, or check back once packages are seeded in MongoDB Atlas."
            action={
              <Button variant="primary" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
            }
          />
        ) : (
          <>
            <p className="mb-5 text-sm text-slate-500">
              Showing {packages.length} of {pagination.total} packages
            </p>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => updateParam("page", String(page - 1))}
                >
                  Previous
                </Button>
                <span className="text-sm font-medium text-ocean">
                  Page {page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => updateParam("page", String(page + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Packages;
