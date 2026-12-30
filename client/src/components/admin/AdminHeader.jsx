import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Menu, User } from "lucide-react";
import useAuth from "../../hooks/useAuth";

const ROUTE_TITLES = {
  "/admin": { title: "Operations Overview", crumb: "Dashboard" },
  "/admin/packages": { title: "Package Management", crumb: "Packages" },
  "/admin/bookings": { title: "Booking Management", crumb: "Bookings" },
  "/admin/reviews": { title: "Review Moderation", crumb: "Reviews" },
  "/admin/inquiries": { title: "Inquiry Management", crumb: "Inquiries" },
  "/admin/users": { title: "Registered Users", crumb: "Users" },
};

const AdminHeader = ({ onMenuClick }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const meta = ROUTE_TITLES[pathname] || ROUTE_TITLES["/admin"];

  return (
    <header className="flex h-20 items-center justify-between border-b border-sand-border bg-white px-4 sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl p-2 text-ocean hover:bg-sand-muted lg:hidden"
          aria-label="Open admin menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <div>
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <Link to="/admin" className="hover:text-ocean">
              Admin
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-sunset">{meta.crumb}</span>
          </div>
          <h1 className="font-display text-xl font-semibold text-ocean sm:text-2xl">
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 rounded-xl border border-sand-border bg-sand px-3.5 py-2 text-sm">
        <User className="h-4 w-4 text-sunset" />
        <span className="font-medium text-ocean">{user?.name || "Admin"}</span>
      </div>
    </header>
  );
};

export default AdminHeader;
