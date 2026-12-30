import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CalendarCheck, CheckCircle2, Info, LogIn } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { bookingService } from "../../services/travelServices";
import { formatDate, formatINR } from "../../utils/formatters";
import Input from "../common/Input";
import Button from "../common/Button";

const getTomorrowISO = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
};

const BookingForm = ({ pkg }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    travelDate: "",
    travelersCount: 1,
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    specialRequests: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        contactName: prev.contactName || user.name || "",
        contactEmail: prev.contactEmail || user.email || "",
        contactPhone: prev.contactPhone || user.phone || "",
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "travelersCount" ? Number(value) : value,
    }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.travelDate) {
      setError("Please select a future travel date.");
      return;
    }

    const selectedDate = new Date(form.travelDate);
    if (Number.isNaN(selectedDate.getTime()) || selectedDate <= new Date()) {
      setError("Travel date must be in the future.");
      return;
    }

    if (!Number.isInteger(form.travelersCount) || form.travelersCount < 1) {
      setError("Number of travelers must be at least 1.");
      return;
    }

    if (form.travelersCount > pkg.maxGroupSize) {
      setError(`Maximum group size for this package is ${pkg.maxGroupSize}.`);
      return;
    }

    if (!form.contactName.trim() || !form.contactEmail.trim() || !form.contactPhone.trim()) {
      setError("Contact name, email, and phone number are required.");
      return;
    }

    try {
      setSubmitting(true);
      // Do NOT send price or totalPrice — backend strictly calculates price from DB
      const res = await bookingService.create({
        packageId: pkg._id,
        travelDate: form.travelDate,
        travelersCount: form.travelersCount,
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),
        specialRequests: form.specialRequests.trim(),
      });
      setCreatedBooking(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Show server-returned booking confirmation (with server-calculated totalPrice)
  if (createdBooking) {
    return (
      <div className="card-surface p-6">
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <h3 className="font-display text-lg font-semibold text-emerald-900">
              Booking Request Submitted
            </h3>
            <p className="mt-1 text-xs text-emerald-800">
              Your trip is saved as <strong>pending</strong> (Pay-Later workflow).
            </p>
          </div>
        </div>

        <dl className="mt-5 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Booking Code</dt>
            <dd className="font-mono font-semibold text-ocean">
              {createdBooking.bookingCode}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Travel Date</dt>
            <dd className="font-medium text-ocean">
              {formatDate(createdBooking.travelDate)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Travelers</dt>
            <dd className="font-medium text-ocean">{createdBooking.travelersCount}</dd>
          </div>
          <div className="flex justify-between border-t border-sand-border pt-2.5">
            <dt className="font-semibold text-ocean">Server-Verified Total</dt>
            <dd className="font-sans text-xl font-bold tracking-tight text-ocean tabular-nums">
              {formatINR(createdBooking.totalPrice)}
            </dd>
          </div>
        </dl>

        <Button
          variant="primary"
          size="lg"
          className="mt-6 w-full"
          onClick={() => navigate("/my-bookings")}
        >
          View My Bookings
        </Button>
      </div>
    );
  }

  const estimatedTotal = Number(pkg.pricePerPerson || 0) * Math.max(1, form.travelersCount || 1);

  return (
    <div className="card-surface p-6">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Price per person
          </span>
          <p className="mt-0.5 font-sans text-3xl font-bold tracking-tight text-ocean tabular-nums">
            {formatINR(pkg.pricePerPerson)}
          </p>
        </div>
        <span className="rounded-full bg-sunset-soft px-2.5 py-1 text-[11px] font-semibold text-sunset">
          Pay Later
        </span>
      </div>

      {pkg.availableDates?.length > 0 && (
        <div className="mt-4 border-t border-sand-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-ocean">
            Suggested Departures
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {pkg.availableDates.slice(0, 4).map((d) => {
              const iso = new Date(d).toISOString().split("T")[0];
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, travelDate: iso }))}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    form.travelDate === iso
                      ? "border-ocean bg-ocean text-white"
                      : "border-sand-border bg-sand-muted text-slate-700 hover:border-ocean"
                  }`}
                >
                  {formatDate(d)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!isAuthenticated ? (
        <div className="mt-6 space-y-4 border-t border-sand-border pt-5">
          <p className="text-sm text-slate-600">
            Sign in with your customer account to request a booking for{" "}
            <strong className="text-ocean">{pkg.title}</strong>.
          </p>
          <Link to="/login" state={{ from: location }} className="block">
            <Button variant="accent" size="lg" className="w-full">
              <LogIn className="h-4 w-4" />
              Login to Book This Trip
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4 border-t border-sand-border pt-5">
          {error && (
            <div className="rounded-xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-xs font-medium text-coral">
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="travelDate"
              name="travelDate"
              type="date"
              label="Travel Date"
              min={getTomorrowISO()}
              value={form.travelDate}
              onChange={handleChange}
              required
            />
            <Input
              id="travelersCount"
              name="travelersCount"
              type="number"
              label={`Travelers (max ${pkg.maxGroupSize})`}
              min={1}
              max={pkg.maxGroupSize}
              value={form.travelersCount}
              onChange={handleChange}
              required
            />
          </div>

          <Input
            id="contactName"
            name="contactName"
            label="Primary Contact Name"
            value={form.contactName}
            onChange={handleChange}
            required
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="contactEmail"
              name="contactEmail"
              type="email"
              label="Contact Email"
              value={form.contactEmail}
              onChange={handleChange}
              required
            />
            <Input
              id="contactPhone"
              name="contactPhone"
              type="tel"
              label="Contact Phone"
              placeholder="+91 98765 43210"
              value={form.contactPhone}
              onChange={handleChange}
              required
            />
          </div>

          <Input
            id="specialRequests"
            name="specialRequests"
            as="textarea"
            rows={2}
            label="Special Requests (Optional)"
            placeholder="Meal preferences, accessibility notes..."
            value={form.specialRequests}
            onChange={handleChange}
            maxLength={500}
          />

          <div className="rounded-xl bg-sand p-3.5 text-xs text-slate-600">
            <div className="flex items-center justify-between text-sm font-semibold text-ocean">
              <span>Estimated Total</span>
              <span>{formatINR(estimatedTotal)}</span>
            </div>
            <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sunset" />
              Estimate only. Final total and price snapshot are calculated strictly
              by the server upon submission.
            </p>
          </div>

          <Button
            type="submit"
            variant="accent"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            <CalendarCheck className="h-4 w-4" />
            {submitting ? "Submitting Request..." : "Request Booking"}
          </Button>
        </form>
      )}
    </div>
  );
};

export default BookingForm;
