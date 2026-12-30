const BADGE_STYLES = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  completed: "bg-sky-100 text-sky-800 border-sky-200",
  cancelled: "bg-rose-100 text-rose-800 border-rose-200",
  paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
  refunded: "bg-slate-100 text-slate-700 border-slate-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
};

const StatusBadge = ({ status }) => {
  const normalized = String(status || "pending").toLowerCase();
  const style = BADGE_STYLES[normalized] || "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${style}`}
    >
      {normalized.replace("_", " ")}
    </span>
  );
};

export default StatusBadge;
