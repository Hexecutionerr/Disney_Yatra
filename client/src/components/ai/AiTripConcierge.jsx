import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  Loader2,
  MapPin,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { aiService } from "../../services/travelServices";
import { formatINR } from "../../utils/formatters";

const QUICK_PROMPTS = [
  "5 days romantic honeymoon under 30k",
  "Family safari trip in India under 25k",
  "Adventure trek in Ladakh or Spiti",
  "Peaceful beach escape under 15k",
];

const AiTripConcierge = () => {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const runSearch = async (text) => {
    const query = String(text || "").trim();
    if (query.length < 3) {
      setError("Describe your dream trip in a few words.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await aiService.recommend(query);
      setResult(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(prompt);
  };

  const handleChip = (chip) => {
    setPrompt(chip);
    runSearch(chip);
  };

  return (
    <>
      {/* Floating Concierge Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-ocean px-5 py-3.5 text-sm font-semibold text-white shadow-2xl ring-2 ring-amber-300/60 transition-all duration-300 hover:scale-105 hover:bg-sunset ${
          open ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
        aria-label="Open AI Trip Planner"
      >
        <Sparkles className="h-4 w-4 text-amber-300" />
        <span>AI Trip Planner</span>
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-ocean-dark/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Slide-Over Concierge Drawer */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-sand shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-sand-border bg-ocean px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-amber-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold leading-none">
                AI Trip Concierge
              </h2>
              <p className="mt-1 text-[11px] text-amber-200/90">
                Smart intent search over live MongoDB catalog
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close AI Trip Planner"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Quick Prompts */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Try asking
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleChip(chip)}
                  className="rounded-full border border-sand-border bg-white px-3 py-1.5 text-xs font-medium text-ocean transition hover:border-sunset hover:text-sunset"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-xs font-medium text-coral">
              {error}
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-sunset" />
              <p className="text-xs font-medium text-slate-500">
                Ranking live packages for your trip...
              </p>
            </div>
          )}

          {!loading && result && (
            <div className="space-y-4">
              {/* AI Summary */}
              <div className="rounded-2xl border border-ocean/10 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.18em]">
                  <span className="text-sunset">Concierge Recommendation</span>
                  <span className="rounded-full bg-sand-muted px-2 py-0.5 text-ocean">
                    {result.mode === "gemini-rag" ? "Gemini RAG" : "Live Scoring"}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {result.summary}
                </p>
              </div>

              {/* Ranked Real Package Cards */}
              <div className="space-y-3">
                {result.recommendations?.map((pkg) => (
                  <Link
                    key={pkg._id}
                    to={`/packages/${pkg.slug}`}
                    onClick={() => setOpen(false)}
                    className="group flex gap-3.5 rounded-2xl border border-sand-border bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-sunset hover:shadow-card"
                  >
                    <img
                      src={pkg.images?.[0]}
                      alt={pkg.title}
                      className="h-24 w-24 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          {pkg.matchPercent}% Match
                        </span>
                        <span className="font-sans text-sm font-bold text-ocean tabular-nums">
                          {formatINR(pkg.pricePerPerson)}
                        </span>
                      </div>
                      <h3 className="mt-1 truncate font-display text-sm font-semibold text-ocean group-hover:text-sunset">
                        {pkg.title}
                      </h3>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-0.5 truncate">
                          <MapPin className="h-3 w-3 text-sunset" />
                          {pkg.destination}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-0.5">
                          <Clock className="h-3 w-3" />
                          {pkg.durationDays}d
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {pkg.matchReasons?.slice(0, 2).map((reason) => (
                          <span
                            key={reason}
                            className="rounded-md bg-sand-muted px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <Link
                to="/packages"
                onClick={() => setOpen(false)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-sand-border bg-white py-2.5 text-xs font-semibold text-ocean transition hover:bg-ocean hover:text-white"
              >
                Browse All Packages <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Prompt Input Footer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-sand-border bg-white p-4"
        >
          <div className="flex items-center gap-2 rounded-xl border border-sand-border bg-sand px-3 py-2 focus-within:border-ocean">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. 4 days hill station under 15k..."
              className="flex-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-ocean text-white transition hover:bg-sunset disabled:opacity-50"
              aria-label="Send prompt"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </aside>
    </>
  );
};

export default AiTripConcierge;
