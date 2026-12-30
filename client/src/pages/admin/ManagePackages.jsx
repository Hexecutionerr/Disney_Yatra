import { useCallback, useEffect, useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import { adminService } from "../../services/travelServices";
import { PACKAGE_CATEGORIES } from "../../assets/destinations";
import { formatINR } from "../../utils/formatters";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { EmptyState, ErrorState, Loader } from "../../components/common/StateFeedback";

const INITIAL_FORM = {
  title: "",
  destination: "",
  country: "India",
  category: "Family",
  durationDays: 5,
  pricePerPerson: 15000,
  maxGroupSize: 12,
  description: "",
  highlightsText: "",
  inclusionsText: "",
  exclusionsText: "",
  imagesText: "",
  itineraryText: "",
  isFeatured: false,
  isActive: true,
};

const toLines = (arr) => (Array.isArray(arr) ? arr.join("\n") : "");
const parseLines = (text) =>
  String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const formatItineraryText = (itinerary) =>
  Array.isArray(itinerary)
    ? itinerary.map((d) => `${d.title} | ${d.description}`).join("\n")
    : "";

const parseItineraryText = (text) =>
  parseLines(text).map((line, idx) => {
    const [title, ...descParts] = line.split("|");
    return {
      dayNumber: idx + 1,
      title: (title || `Day ${idx + 1}`).trim(),
      description: descParts.join("|").trim() || "Guided sightseeing and leisure.",
    };
  });

const ManagePackages = () => {
  const [packages, setPackages] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const loadPackages = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getPackages({ page, limit: 10 });
      setPackages(res.data?.packages || []);
      setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0 });
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

  const filtered = useMemo(() => {
    if (!search.trim()) return packages;
    const q = search.trim().toLowerCase();
    return packages.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.destination?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    );
  }, [packages, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (pkg) => {
    setEditingId(pkg._id);
    setForm({
      title: pkg.title || "",
      destination: pkg.destination || "",
      country: pkg.country || "India",
      category: pkg.category || "Family",
      durationDays: pkg.durationDays || 1,
      pricePerPerson: pkg.pricePerPerson || 0,
      maxGroupSize: pkg.maxGroupSize || 12,
      description: pkg.description || "",
      highlightsText: toLines(pkg.highlights),
      inclusionsText: toLines(pkg.inclusions),
      exclusionsText: toLines(pkg.exclusions),
      imagesText: toLines(pkg.images),
      itineraryText: formatItineraryText(pkg.itinerary),
      isFeatured: Boolean(pkg.isFeatured),
      isActive: Boolean(pkg.isActive),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (form.title.trim().length < 3 || form.description.trim().length < 20) {
      setFormError("Title (min 3 chars) and description (min 20 chars) are required.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      destination: form.destination.trim(),
      country: form.country.trim() || "India",
      category: form.category,
      durationDays: Number(form.durationDays),
      pricePerPerson: Number(form.pricePerPerson),
      maxGroupSize: Number(form.maxGroupSize),
      description: form.description.trim(),
      highlights: parseLines(form.highlightsText),
      inclusions: parseLines(form.inclusionsText),
      exclusions: parseLines(form.exclusionsText),
      images: parseLines(form.imagesText),
      itinerary: parseItineraryText(form.itineraryText),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };

    try {
      setSaving(true);
      if (editingId) {
        await adminService.updatePackage(editingId, payload);
        setFeedback({ type: "success", text: "Package updated successfully." });
      } else {
        await adminService.createPackage(payload);
        setFeedback({ type: "success", text: "Package created successfully." });
      }
      setModalOpen(false);
      await loadPackages();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (pkg) => {
    try {
      await adminService.updatePackage(pkg._id, { isActive: !pkg.isActive });
      setFeedback({
        type: "success",
        text: `Package "${pkg.title}" is now ${!pkg.isActive ? "active" : "inactive"}.`,
      });
      await loadPackages();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleDelete = async (pkg) => {
    if (!window.confirm(`Delete "${pkg.title}"? Packages with bookings cannot be deleted.`)) {
      return;
    }
    try {
      await adminService.deletePackage(pkg._id);
      setFeedback({ type: "success", text: "Package deleted successfully." });
      await loadPackages();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter current page by title or destination..."
            className="w-full rounded-xl border border-sand-border bg-white py-2.5 pl-10 pr-4 text-sm focus:border-ocean focus:outline-none"
          />
        </div>
        <Button variant="accent" size="md" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Package
        </Button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-coral/30 bg-coral/10 text-coral"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <Loader label="Loading packages..." />
      ) : error ? (
        <ErrorState title="Could not load packages" message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No packages found"
          message="Create your first tour package or clear your search filter."
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sand-border bg-sand text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Duration</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border">
                {filtered.map((pkg) => (
                  <tr key={pkg._id} className="hover:bg-sand/50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ocean">{pkg.title}</p>
                      <p className="text-xs text-slate-500">
                        {pkg.destination}
                        {pkg.isFeatured ? " • Featured" : ""}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{pkg.category}</td>
                    <td className="px-5 py-4 font-semibold text-ocean">
                      {formatINR(pkg.pricePerPerson)}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{pkg.durationDays} Days</td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => toggleActive(pkg)}
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          pkg.isActive
                            ? "border-emerald-200 bg-emerald-100 text-emerald-800"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        {pkg.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(pkg)}
                          className="rounded-lg p-1.5 text-ocean hover:bg-sand-muted"
                          aria-label={`Edit ${pkg.title}`}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(pkg)}
                          className="rounded-lg p-1.5 text-coral hover:bg-coral/10"
                          aria-label={`Delete ${pkg.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm font-medium text-ocean">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ocean-dark/60 p-4 backdrop-blur-sm">
          <div className="card-surface max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-ocean">
                {editingId ? "Edit Tour Package" : "Create Tour Package"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-sand-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-xs font-medium text-coral">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="pkg-title"
                  label="Package Title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
                <Input
                  id="pkg-destination"
                  label="Destination"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  id="pkg-country"
                  label="Country"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                />
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ocean">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-sand-border bg-white px-4 py-2.5 text-sm focus:border-ocean focus:outline-none"
                  >
                    {PACKAGE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <Input
                  id="pkg-days"
                  type="number"
                  min={1}
                  max={30}
                  label="Duration (Days)"
                  value={form.durationDays}
                  onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="pkg-price"
                  type="number"
                  min={0}
                  label="Price per Person (INR)"
                  value={form.pricePerPerson}
                  onChange={(e) => setForm({ ...form, pricePerPerson: e.target.value })}
                  required
                />
                <Input
                  id="pkg-group"
                  type="number"
                  min={1}
                  max={50}
                  label="Max Group Size"
                  value={form.maxGroupSize}
                  onChange={(e) => setForm({ ...form, maxGroupSize: e.target.value })}
                  required
                />
              </div>

              <Input
                id="pkg-desc"
                as="textarea"
                rows={3}
                label="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />

              <Input
                id="pkg-images"
                as="textarea"
                rows={2}
                label="Image URLs (one per line)"
                placeholder="https://images.unsplash.com/..."
                value={form.imagesText}
                onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
              />

              <Input
                id="pkg-itinerary"
                as="textarea"
                rows={3}
                label="Itinerary (one day per line: Title | Description)"
                placeholder="Arrival in Kochi | Transfer to Munnar tea hills"
                value={form.itineraryText}
                onChange={(e) => setForm({ ...form, itineraryText: e.target.value })}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="pkg-inclusions"
                  as="textarea"
                  rows={2}
                  label="Inclusions (one per line)"
                  value={form.inclusionsText}
                  onChange={(e) => setForm({ ...form, inclusionsText: e.target.value })}
                />
                <Input
                  id="pkg-exclusions"
                  as="textarea"
                  rows={2}
                  label="Exclusions (one per line)"
                  value={form.exclusionsText}
                  onChange={(e) => setForm({ ...form, exclusionsText: e.target.value })}
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1 text-sm">
                <label className="inline-flex items-center gap-2 font-medium text-ocean">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured on Home page
                </label>
                <label className="inline-flex items-center gap-2 font-medium text-ocean">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Active (visible publicly)
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-sand-border pt-4">
                <Button variant="outline" size="md" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="md" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Update Package" : "Create Package"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePackages;
