import { useEffect, useState } from "react";
import { CheckCircle2, Save, Shield, User } from "lucide-react";
import useAuth from "../hooks/useAuth";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import { formatDate } from "../utils/formatters";

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (form.name.trim().length < 2 || form.name.trim().length > 60) {
      setError("Name must be between 2 and 60 characters.");
      return;
    }

    if (form.phone.trim().length > 20) {
      setError("Phone number cannot exceed 20 characters.");
      return;
    }

    try {
      setSubmitting(true);
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
      });
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sunset">
          Customer Account
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold text-ocean">
          My Profile
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Update your contact details. Email and account role are managed by the
          system and cannot be modified here.
        </p>

        <div className="card-surface mt-8 p-7 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand-border pb-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ocean text-sunset">
                <User className="h-7 w-7" />
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold text-ocean">
                  {user?.name}
                </h2>
                <p className="text-sm text-slate-500">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-full bg-sand-muted px-3.5 py-1.5 text-xs font-semibold capitalize text-ocean">
              <Shield className="h-3.5 w-3.5 text-sunset" />
              {user?.role}
            </div>
          </div>

          {success && (
            <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              id="profile-name"
              name="name"
              label="Full Name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <Input
              id="profile-email"
              name="email"
              type="email"
              label="Email Address (read-only)"
              value={user?.email || ""}
              disabled
              className="cursor-not-allowed bg-sand-muted text-slate-500"
            />
            <Input
              id="profile-phone"
              name="phone"
              type="tel"
              label="Phone Number"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={handleChange}
            />

            {user?.createdAt && (
              <p className="text-xs text-slate-500">
                Member since {formatDate(user.createdAt)}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
            >
              <Save className="h-4 w-4" />
              {submitting ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
