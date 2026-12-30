import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Search, X } from "lucide-react";
import { adminService } from "../../services/travelServices";
import { formatDate, formatINR } from "../../utils/formatters";
import Button from "../../components/common/Button";
import StatusBadge from "../../components/common/StatusBadge";
import { EmptyState, ErrorState, Loader } from "../../components/common/StateFeedback";

// Mirrors backend ALLOWED_BOOKING_TRANSITIONS in server/controllers/adminController.js
const ALLOWED_NEXT_STATUS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [selected, setSelected] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      const res = await adminService.getBookings(params);
      setBookings(res.data?.bookings || []);
      setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0 });
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const filtered = useMemo(() => {
    if (!search.trim()) return bookings;
    const q = search.trim().toLowerCase();
    return bookings.filter(
      (b) =>
        b.bookingCode?.toLowerCase().includes(q) ||
        b.contactName?.toLowerCase().includes(q) ||
        b.contactEmail?.toLowerCase().includes(q) ||
        b.user?.name?.toLowerCase().includes(q)
    );
  }, [bookings, search]);

  const updateStatus = async (bookingId, payload) => {
    try {
      setUpdatingId(bookingId);
      setFeedback(null);
      const res = await adminService.updateBookingStatus(bookingId, payload);
      setFeedback({ type: "success", text: res.message || "Booking updated." });
      if (selected?._id === bookingId) {
        setSelected((prev) => (prev ? { ...prev, ...res.data } : null));
      }
      await loadBookings();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking code or customer..."
            className="w-full rounded-xl border border-sand-border bg-white py-2.5 pl-10 pr-4 text-sm focus:border-ocean focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-sand-border bg-white px-4 py-2.5 text-sm focus:border-ocean focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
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
        <Loader label="Loading bookings..." />
      ) : error ? (
        <ErrorState title="Could not load bookings" message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No bookings found" message="Try changing the status filter or search query." />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sand-border bg-sand text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Booking</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Travel</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Booking Status</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border">
                {filtered.map((b) => {
                  const nextStates = ALLOWED_NEXT_STATUS[b.bookingStatus] || [];
                  return (
                    <tr key={b._id} className="hover:bg-sand/50">
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs font-semibold text-ocean">
                          {b.bookingCode}
                        </p>
                        <p className="font-medium text-ocean">
                          {b.package?.title || "Package"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-slate-800">{b.user?.name || b.contactName}</p>
                        <p className="text-xs text-slate-500">{b.contactEmail}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p>{formatDate(b.travelDate)}</p>
                        <p>{b.travelersCount} travelers</p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-ocean">
                        {formatINR(b.totalPrice)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="space-y-1.5">
                          <StatusBadge status={b.bookingStatus} />
                          {nextStates.length > 0 && (
                            <select
                              disabled={updatingId === b._id}
                              value=""
                              onChange={(e) => {
                                if (e.target.value) {
                                  updateStatus(b._id, { bookingStatus: e.target.value });
                                }
                              }}
                              className="block rounded-lg border border-sand-border bg-white px-2 py-1 text-xs focus:border-ocean focus:outline-none"
                            >
                              <option value="">Move to...</option>
                              {nextStates.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          disabled={updatingId === b._id}
                          value={b.paymentStatus}
                          onChange={(e) =>
                            updateStatus(b._id, { paymentStatus: e.target.value })
                          }
                          className="rounded-lg border border-sand-border bg-white px-2.5 py-1 text-xs font-medium capitalize focus:border-ocean focus:outline-none"
                        >
                          <option value="pending">pending</option>
                          <option value="paid">paid</option>
                          <option value="refunded">refunded</option>
                        </select>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(b)}
                          className="rounded-lg p-1.5 text-ocean hover:bg-sand-muted"
                          aria-label={`View ${b.bookingCode}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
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

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ocean-dark/60 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div className="card-surface w-full max-w-lg p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-sunset">{selected.bookingCode}</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-ocean">
                  {selected.package?.title || "Booking Details"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-sand-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <dl className="mt-5 space-y-2.5 border-t border-sand-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Customer</dt>
                <dd className="font-medium text-ocean">{selected.contactName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Email</dt>
                <dd className="text-slate-700">{selected.contactEmail}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Phone</dt>
                <dd className="text-slate-700">{selected.contactPhone}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Price Snapshot / Person</dt>
                <dd className="font-medium text-ocean">{formatINR(selected.pricePerPersonSnapshot)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Total Price</dt>
                <dd className="font-sans text-lg font-bold tracking-tight text-ocean tabular-nums">{formatINR(selected.totalPrice)}</dd>
              </div>
              {selected.specialRequests && (
                <div className="border-t border-sand-border pt-3">
                  <dt className="text-xs font-semibold uppercase text-slate-500">Special Requests</dt>
                  <dd className="mt-1 text-slate-700">{selected.specialRequests}</dd>
                </div>
              )}
            </dl>
            <div className="mt-6 flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBookings;
