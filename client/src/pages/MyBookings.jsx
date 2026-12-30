import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Eye, Users, X, XCircle } from "lucide-react";
import { bookingService } from "../services/travelServices";
import { formatDate, formatINR } from "../utils/formatters";
import Button from "../components/common/Button";
import StatusBadge from "../components/common/StatusBadge";
import { EmptyState, ErrorState, Loader } from "../components/common/StateFeedback";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await bookingService.getMyBookings();
      setBookings(res.data || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleViewDetails = async (bookingId) => {
    try {
      setDetailsLoading(true);
      const res = await bookingService.getById(bookingId);
      setSelectedBooking(res.data);
    } catch (err) {
      setActionMessage({ type: "error", text: err.message });
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCancel = async (booking) => {
    const confirmed = window.confirm(
      `Cancel booking ${booking.bookingCode} for "${booking.package?.title || "this package"}"?`
    );
    if (!confirmed) return;

    try {
      setCancellingId(booking._id);
      setActionMessage(null);
      await bookingService.cancel(booking._id);
      setActionMessage({
        type: "success",
        text: `Booking ${booking.bookingCode} has been cancelled.`,
      });
      if (selectedBooking?._id === booking._id) {
        setSelectedBooking((prev) =>
          prev ? { ...prev, bookingStatus: "cancelled" } : null
        );
      }
      await loadBookings();
    } catch (err) {
      setActionMessage({ type: "error", text: err.message });
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="container-page py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sunset">
            Customer Account
          </span>
          <h1 className="mt-2 font-display text-4xl font-bold text-ocean">
            My Bookings
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Track your trip requests, booking codes, and payment statuses.
          </p>
        </div>
        <Link to="/packages">
          <Button variant="primary" size="sm">
            Explore Packages
          </Button>
        </Link>
      </div>

      {actionMessage && (
        <div
          className={`mt-6 rounded-xl border px-4 py-3 text-sm font-medium ${
            actionMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-coral/30 bg-coral/10 text-coral"
          }`}
        >
          {actionMessage.text}
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <Loader label="Loading your bookings..." />
        ) : error ? (
          <ErrorState
            title="Could not load bookings"
            message={error}
            action={
              <Button variant="outline" size="sm" onClick={loadBookings}>
                Try Again
              </Button>
            }
          />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            message="Once you request a trip on any package page, it will appear right here."
            action={
              <Link to="/packages">
                <Button variant="accent" size="sm">
                  Browse Tour Packages
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const canCancel = ["pending", "confirmed"].includes(
                booking.bookingStatus
              );
              return (
                <article
                  key={booking._id}
                  className="card-surface flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-lg bg-sand-muted px-2.5 py-1 font-mono text-xs font-semibold text-ocean">
                        {booking.bookingCode}
                      </span>
                      <StatusBadge status={booking.bookingStatus} />
                      <span className="text-xs text-slate-500">
                        Payment: <StatusBadge status={booking.paymentStatus} />
                      </span>
                    </div>

                    <h2 className="font-display text-2xl font-semibold text-ocean">
                      {booking.package?.title || "Tour Package"}
                    </h2>

                    <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-sunset" />
                        {formatDate(booking.travelDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-ocean" />
                        {booking.travelersCount}{" "}
                        {booking.travelersCount === 1 ? "traveler" : "travelers"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-3 border-t border-sand-border pt-4 md:items-end md:border-t-0 md:pt-0">
                    <div className="md:text-right">
                      <span className="block text-xs text-slate-500">
                        Total Price
                      </span>
                      <span className="font-sans text-2xl font-bold tracking-tight text-ocean tabular-nums">
                        {formatINR(booking.totalPrice)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(booking._id)}
                        disabled={detailsLoading}
                      >
                        <Eye className="h-4 w-4" />
                        Details
                      </Button>
                      {canCancel && (
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={cancellingId === booking._id}
                          onClick={() => handleCancel(booking)}
                        >
                          <XCircle className="h-4 w-4" />
                          {cancellingId === booking._id
                            ? "Cancelling..."
                            : "Cancel"}
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ocean-dark/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="card-surface w-full max-w-lg p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold text-sunset">
                  {selectedBooking.bookingCode}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-ocean">
                  {selectedBooking.package?.title || "Booking Details"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-sand-muted"
                aria-label="Close booking details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-6 space-y-3 border-t border-sand-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Status</dt>
                <dd>
                  <StatusBadge status={selectedBooking.bookingStatus} />
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Payment</dt>
                <dd>
                  <StatusBadge status={selectedBooking.paymentStatus} />
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Travel Date</dt>
                <dd className="font-medium text-ocean">
                  {formatDate(selectedBooking.travelDate)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Travelers</dt>
                <dd className="font-medium text-ocean">
                  {selectedBooking.travelersCount}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Price Snapshot (per person)</dt>
                <dd className="font-medium text-ocean">
                  {formatINR(selectedBooking.pricePerPersonSnapshot)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-sand-border pt-3">
                <dt className="font-semibold text-ocean">Total Price</dt>
                <dd className="font-sans text-xl font-bold tracking-tight text-ocean tabular-nums">
                  {formatINR(selectedBooking.totalPrice)}
                </dd>
              </div>
              <div className="border-t border-sand-border pt-3">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Contact Information
                </dt>
                <dd className="mt-1 text-slate-700">
                  {selectedBooking.contactName} • {selectedBooking.contactEmail} •{" "}
                  {selectedBooking.contactPhone}
                </dd>
              </div>
              {selectedBooking.specialRequests && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Special Requests
                  </dt>
                  <dd className="mt-1 text-slate-700">
                    {selectedBooking.specialRequests}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-6 flex justify-end gap-2">
              {selectedBooking.package?.slug && (
                <Link to={`/packages/${selectedBooking.package.slug}`}>
                  <Button variant="outline" size="sm">
                    View Package
                  </Button>
                </Link>
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
