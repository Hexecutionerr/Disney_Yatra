import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  IndianRupee,
  MailQuestion,
  Package,
  Users,
} from "lucide-react";
import { adminService } from "../../services/travelServices";
import { formatDate, formatINR } from "../../utils/formatters";
import StatusBadge from "../../components/common/StatusBadge";
import { EmptyState, ErrorState, Loader } from "../../components/common/StateFeedback";

const STATUS_BAR_COLORS = {
  pending: "bg-amber-500",
  confirmed: "bg-emerald-500",
  completed: "bg-sky-500",
  cancelled: "bg-rose-500",
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const [statsRes, bookingsRes, inquiriesRes] = await Promise.all([
        adminService.getStats(),
        adminService.getBookings({ page: 1, limit: 5 }),
        adminService.getInquiries({ page: 1, limit: 5 }),
      ]);
      setStats(statsRes.data);
      setRecentBookings(bookingsRes.data?.bookings || []);
      setRecentInquiries(inquiriesRes.data?.inquiries || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <Loader label="Loading dashboard statistics..." />;

  if (error) {
    return (
      <div className="space-y-6">
        <ErrorState title="Live admin stats unavailable" message={error} />
        <div className="card-surface p-6 text-sm text-slate-600">
          Connected to <code>GET /api/admin/stats</code>,{" "}
          <code>GET /api/admin/bookings</code>, and{" "}
          <code>GET /api/admin/inquiries</code>. Once MongoDB Atlas is connected and
          you sign in as an admin, live metrics will appear here automatically.
        </div>
      </div>
    );
  }

  const cards = [
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: Users },
    { label: "Total Packages", value: stats?.totalPackages ?? 0, icon: Package },
    { label: "Total Bookings", value: stats?.totalBookings ?? 0, icon: CalendarCheck },
    { label: "Pending Bookings", value: stats?.pendingBookings ?? 0, icon: Clock },
    { label: "Pending Inquiries", value: stats?.newInquiries ?? 0, icon: MailQuestion },
    {
      label: "Confirmed Revenue",
      value: formatINR(stats?.confirmedRevenue ?? 0),
      icon: IndianRupee,
    },
  ];

  const totalForBars = Math.max(1, stats?.totalBookings || 0);

  return (
    <div className="space-y-8">
      {/* Statistic Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card-surface flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sunset-soft text-sunset">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
              </p>
              <p className="mt-1 font-sans text-2xl font-bold tracking-tight text-ocean tabular-nums">
                {value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Status Breakdown */}
      {stats?.bookingStatusCounts && (
        <div className="card-surface p-6">
          <h2 className="font-display text-xl font-semibold text-ocean">
            Booking Status Breakdown
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(stats.bookingStatusCounts).map(([status, count]) => {
              const pct = Math.round((count / totalForBars) * 100);
              return (
                <div
                  key={status}
                  className="rounded-xl border border-sand-border bg-sand p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {status}
                    </span>
                    <span className="text-xs font-semibold text-ocean">{pct}%</span>
                  </div>
                  <p className="mt-1 font-sans text-2xl font-bold tracking-tight text-ocean tabular-nums">
                    {count}
                  </p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand-border">
                    <div
                      className={`h-full rounded-full ${STATUS_BAR_COLORS[status] || "bg-ocean"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Bookings & Inquiries */}
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-ocean">
              Recent Bookings
            </h2>
            <Link
              to="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sunset hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentBookings.length === 0 ? (
              <EmptyState title="No bookings yet" message="Customer booking requests will appear here." />
            ) : (
              recentBookings.map((b) => (
                <div
                  key={b._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand-border bg-sand p-3.5 text-sm"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-ocean">
                      {b.bookingCode}
                    </p>
                    <p className="font-medium text-ocean">
                      {b.package?.title || "Package"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {b.user?.name || b.contactName} • {formatDate(b.travelDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={b.bookingStatus} />
                    <p className="mt-1 text-xs font-semibold text-ocean">
                      {formatINR(b.totalPrice)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-ocean">
              Recent Inquiries
            </h2>
            <Link
              to="/admin/inquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sunset hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentInquiries.length === 0 ? (
              <EmptyState title="No inquiries yet" message="Customer inquiries will appear here." />
            ) : (
              recentInquiries.map((inq) => (
                <div
                  key={inq._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand-border bg-sand p-3.5 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ocean">{inq.subject}</p>
                    <p className="text-xs text-slate-500">
                      {inq.name} • {inq.email}
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold capitalize text-ocean border border-sand-border">
                    {inq.status.replace("_", " ")}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
