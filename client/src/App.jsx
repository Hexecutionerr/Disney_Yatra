import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import AdminLayout from "./layouts/AdminLayout";
import { AdminRoute, ProtectedRoute } from "./routes/ProtectedRoute";
import { Loader } from "./components/common/StateFeedback";
import Home from "./pages/Home";

// Route-based code splitting for smaller initial bundle
const Destinations = lazy(() => import("./pages/Destinations"));
const CityGuide = lazy(() => import("./pages/CityGuide"));
const Packages = lazy(() => import("./pages/Packages"));
const PackageDetails = lazy(() => import("./pages/PackageDetails"));
const MyBookings = lazy(() => import("./pages/MyBookings"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Profile = lazy(() => import("./pages/Profile"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Lazy-loaded Admin Dashboard modules
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const ManagePackages = lazy(() => import("./pages/admin/ManagePackages"));
const ManageBookings = lazy(() => import("./pages/admin/ManageBookings"));
const ManageReviews = lazy(() => import("./pages/admin/ManageReviews"));
const ManageInquiries = lazy(() => import("./pages/admin/ManageInquiries"));
const ManageUsers = lazy(() => import("./pages/admin/ManageUsers"));

const PageLoader = () => (
  <div className="container-page py-20">
    <Loader label="Loading page..." />
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Customer-facing pages */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/destinations" element={<Destinations />} />
            <Route path="/explore/:citySlug" element={<CityGuide />} />
            <Route path="/packages" element={<Packages />} />
            <Route path="/packages/:slug" element={<PackageDetails />} />
            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute>
                  <MyBookings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <Wishlist />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Admin Panel (protected by AdminRoute) */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="packages" element={<ManagePackages />} />
            <Route path="bookings" element={<ManageBookings />} />
            <Route path="reviews" element={<ManageReviews />} />
            <Route path="inquiries" element={<ManageInquiries />} />
            <Route path="users" element={<ManageUsers />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
