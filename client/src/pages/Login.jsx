import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Compass, LogIn } from "lucide-react";
import useAuth from "../hooks/useAuth";
import Input from "../components/common/Input";
import Button from "../components/common/Button";

const Login = () => {
  const { login, authError, setAuthError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
    setAuthError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError("Please enter both email and password.");
      return;
    }

    try {
      setSubmitting(true);
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });
      navigate(user.role === "admin" ? "/admin" : redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = error || authError;

  return (
    <div className="container-page flex min-h-[75vh] items-center justify-center py-14">
      <div className="card-surface w-full max-w-md p-8 sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ocean text-sunset">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold text-ocean">
            Welcome Back
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in to access your Disney Yatra bookings and account.
          </p>
        </div>

        {displayError && (
          <div className="mt-6 rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            id="email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            required
          />
          <Input
            id="password"
            name="password"
            type="password"
            label="Password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="mt-2 w-full"
            disabled={submitting}
          >
            <LogIn className="h-4 w-4" />
            {submitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to Disney Yatra?{" "}
          <Link to="/register" className="font-semibold text-sunset hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
