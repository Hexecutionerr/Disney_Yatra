import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Compass, Heart, LogOut, Menu, Shield, User, X } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import Button from "./Button";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/destinations", label: "Destinations" },
  { to: "/packages", label: "Tour Packages" },
  { to: "/contact", label: "Contact" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isHomeTop = pathname === "/" && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `relative px-1 py-1 text-sm font-medium tracking-wide transition-colors ${
      isHomeTop
        ? isActive
          ? "text-amber-300"
          : "text-white/90 hover:text-white"
        : isActive
          ? "text-sunset"
          : "text-slate-700 hover:text-ocean"
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        isHomeTop
          ? "border-b border-white/10 bg-ocean-dark/25 backdrop-blur-md"
          : "border-b border-sand-border/90 bg-sand/95 shadow-sm backdrop-blur-lg"
      }`}
    >
      <div className="container-page flex h-20 items-center justify-between">
        {/* Brand Lockup */}
        <Link to="/" className="group flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 ${
              isHomeTop
                ? "bg-white/15 text-amber-300 ring-1 ring-white/25 backdrop-blur-sm"
                : "bg-ocean text-sunset shadow-sm"
            }`}
          >
            <Compass className="h-5 w-5 transition-transform duration-500 group-hover:rotate-45" />
          </div>
          <div>
            <span
              className={`block font-display text-xl font-bold leading-none tracking-tight transition-colors ${
                isHomeTop ? "text-white" : "text-ocean"
              }`}
            >
              Disney Yatra
            </span>
            <span
              className={`mt-1 block text-[10px] font-semibold uppercase tracking-[0.24em] transition-colors ${
                isHomeTop ? "text-amber-200/80" : "text-slate-500"
              }`}
            >
              Curated Journeys
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === "/"}>
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span
                      className={`absolute inset-x-0 -bottom-1 h-0.5 rounded-full ${
                        isHomeTop ? "bg-amber-300" : "bg-sunset"
                      }`}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <NavLink to="/my-bookings" className={linkClass}>
                My Bookings
              </NavLink>
              <NavLink
                to="/wishlist"
                className={linkClass}
                aria-label="My Wishlist"
                title="Saved Trips"
              >
                <Heart className="h-4 w-4" />
              </NavLink>
              {isAdmin && (
                <Link to="/admin">
                  <button
                    type="button"
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      isHomeTop
                        ? "border border-white/25 bg-white/10 text-white hover:bg-white/20"
                        : "border border-ocean/20 bg-white text-ocean hover:bg-sand-muted"
                    }`}
                  >
                    <Shield className={`h-3.5 w-3.5 ${isHomeTop ? "text-amber-300" : "text-sunset"}`} />
                    Admin
                  </button>
                </Link>
              )}
              <Link
                to="/profile"
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isHomeTop
                    ? "bg-white/15 text-white ring-1 ring-white/25 hover:bg-white/25"
                    : "bg-ocean/5 text-ocean ring-1 ring-ocean/10 hover:bg-sunset-soft"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold uppercase ${
                    isHomeTop ? "bg-amber-400 text-ocean-dark" : "bg-ocean text-amber-300"
                  }`}
                >
                  {(user.name || "U").charAt(0)}
                </span>
                {user.name}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  isHomeTop
                    ? "text-white/85 hover:bg-white/10 hover:text-white"
                    : "text-slate-600 hover:bg-ocean/5 hover:text-ocean"
                }`}
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">
                <button
                  type="button"
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                    isHomeTop
                      ? "text-white hover:bg-white/10"
                      : "text-ocean hover:bg-ocean/5"
                  }`}
                >
                  Login
                </button>
              </Link>
              <Link to="/register">
                <Button variant={isHomeTop ? "accent" : "primary"} size="sm">
                  Create Account
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className={`rounded-xl p-2 transition md:hidden ${
            isHomeTop ? "text-white hover:bg-white/10" : "text-ocean hover:bg-sand-muted"
          }`}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="border-t border-sand-border bg-white px-4 py-5 shadow-lg md:hidden">
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive ? "bg-sunset-soft text-sunset" : "text-slate-700 hover:bg-sand-muted"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-sand-border pt-4">
            {isAuthenticated ? (
              <>
                <div className="px-3 py-1 text-xs font-semibold text-slate-500">
                  Signed in as {user.name} ({user.role})
                </div>
                <Link to="/my-bookings" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    My Bookings
                  </Button>
                </Link>
                <Link to="/wishlist" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    <Heart className="h-4 w-4" />
                    Saved Wishlist
                  </Button>
                </Link>
                <Link to="/profile" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    <User className="h-4 w-4" />
                    Profile
                  </Button>
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setOpen(false)}>
                    <Button variant="outline" className="w-full">
                      <Shield className="h-4 w-4 text-sunset" />
                      Admin Dashboard
                    </Button>
                  </Link>
                )}
                <Button variant="danger" className="w-full" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Create Account
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
