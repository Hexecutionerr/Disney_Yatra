import { AlertCircle, Compass, Loader2 } from "lucide-react";

export const Loader = ({ label = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
    <Loader2 className="h-8 w-8 animate-spin text-sunset" />
    <p className="text-sm font-medium text-slate-600">{label}</p>
  </div>
);

export const ErrorState = ({ title = "Unable to load data", message, action }) => (
  <div className="mx-auto max-w-lg rounded-2xl border border-coral/25 bg-coral/5 p-8 text-center">
    <AlertCircle className="mx-auto h-9 w-9 text-coral" />
    <h3 className="mt-3 font-display text-xl font-semibold text-ocean">{title}</h3>
    {message && <p className="mt-2 text-sm text-slate-600">{message}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const EmptyState = ({ title = "Nothing here yet", message, action }) => (
  <div className="mx-auto max-w-lg rounded-2xl border border-sand-border bg-white p-10 text-center shadow-card">
    <Compass className="mx-auto h-10 w-10 text-sunset" />
    <h3 className="mt-3 font-display text-xl font-semibold text-ocean">{title}</h3>
    {message && <p className="mt-2 text-sm text-slate-600">{message}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
