import { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { inquiryService } from "../services/travelServices";
import useAuth from "../hooks/useAuth";
import Input from "../components/common/Input";
import Button from "../components/common/Button";

const Contact = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    try {
      setSubmitting(true);
      const res = await inquiryService.submit({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSuccessMessage(res.message || "Your inquiry has been submitted!");
      setForm((prev) => ({ ...prev, subject: "", message: "" }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-16">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sunset">
            Get in Touch
          </span>
          <h1 className="mt-2 font-display text-4xl font-bold text-ocean sm:text-5xl">
            Contact &amp; Trip Inquiry
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Have questions about a tour package or want a customized family
            itinerary? Send us a message and it will be logged directly with our
            travel desk via the Disney Yatra API.
          </p>

          <div className="mt-10 space-y-5">
            {[
              { icon: MapPin, label: "Office", value: "Bengaluru & Mumbai, India" },
              { icon: Phone, label: "Phone", value: "+91 90000 00000" },
              { icon: Mail, label: "Email", value: "hello@disneyyatra.example" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sunset-soft text-sunset">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {label}
                  </p>
                  <p className="text-sm font-medium text-ocean">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="card-surface p-7 sm:p-10">
            {successMessage && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <p>{successMessage}</p>
              </div>
            )}

            {error && (
              <div className="mb-6 rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="name"
                  name="name"
                  label="Your Name"
                  placeholder="Priya Patel"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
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
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  label="Phone (Optional)"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={handleChange}
                />
                <Input
                  id="subject"
                  name="subject"
                  label="Subject"
                  placeholder="Custom 7-day Rajasthan family trip"
                  value={form.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <Input
                id="message"
                name="message"
                as="textarea"
                rows={5}
                label="Message"
                placeholder="Tell us your preferred travel dates, number of travelers, and destinations..."
                value={form.message}
                onChange={handleChange}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
                disabled={submitting}
              >
                <Send className="h-4 w-4" />
                {submitting ? "Sending Inquiry..." : "Submit Inquiry"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
