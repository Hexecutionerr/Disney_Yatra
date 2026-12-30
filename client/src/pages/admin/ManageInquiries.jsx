import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Search, X } from "lucide-react";
import { adminService } from "../../services/travelServices";
import { formatDate } from "../../utils/formatters";
import Button from "../../components/common/Button";
import { EmptyState, ErrorState, Loader } from "../../components/common/StateFeedback";

const ManageInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [selected, setSelected] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const loadInquiries = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      const res = await adminService.getInquiries(params);
      setInquiries(res.data?.inquiries || []);
      setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0 });
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const filtered = useMemo(() => {
    if (!search.trim()) return inquiries;
    const q = search.trim().toLowerCase();
    return inquiries.filter(
      (i) =>
        i.name?.toLowerCase().includes(q) ||
        i.email?.toLowerCase().includes(q) ||
        i.subject?.toLowerCase().includes(q)
    );
  }, [inquiries, search]);

  const handleStatusChange = async (id, status) => {
    try {
      setUpdatingId(id);
      setFeedback(null);
      await adminService.updateInquiryStatus(id, status);
      setFeedback({ type: "success", text: `Inquiry status updated to '${status}'.` });
      if (selected?._id === id) setSelected((prev) => (prev ? { ...prev, status } : null));
      await loadInquiries();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or subject..."
            className="w-full rounded-xl border border-sand-border bg-white py-2.5 pl-10 pr-4 text-sm focus:border-ocean focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-sand-border bg-white px-4 py-2.5 text-sm focus:border-ocean focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-coral/30 bg-coral/10 text-coral"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <Loader label="Loading inquiries..." />
      ) : error ? (
        <ErrorState title="Could not load inquiries" message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No inquiries found" message="Customer contact messages will appear here." />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sand-border bg-sand text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border">
                {filtered.map((inq) => (
                  <tr key={inq._id} className="hover:bg-sand/50">
                    <td className="px-5 py-4 font-medium text-ocean">{inq.subject}</td>
                    <td className="px-5 py-4">
                      <p className="text-slate-800">{inq.name}</p>
                      <p className="text-xs text-slate-500">{inq.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(inq.createdAt)}</td>
                    <td className="px-5 py-4">
                      <select
                        disabled={updatingId === inq._id}
                        value={inq.status}
                        onChange={(e) => handleStatusChange(inq._id, e.target.value)}
                        className="rounded-lg border border-sand-border bg-white px-2.5 py-1 text-xs font-medium capitalize focus:border-ocean focus:outline-none"
                      >
                        <option value="new">new</option>
                        <option value="in_progress">in_progress</option>
                        <option value="resolved">resolved</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(inq)}
                        className="rounded-lg p-1.5 text-ocean hover:bg-sand-muted"
                        aria-label={`View inquiry from ${inq.name}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm font-medium text-ocean">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ocean-dark/60 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div className="card-surface w-full max-w-lg p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <h2 className="font-display text-2xl font-bold text-ocean">{selected.subject}</h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-sand-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              From <strong>{selected.name}</strong> ({selected.email}
              {selected.phone ? ` • ${selected.phone}` : ""}) on {formatDate(selected.createdAt)}
            </p>
            <p className="mt-5 whitespace-pre-line rounded-xl bg-sand p-4 text-sm leading-relaxed text-slate-700">
              {selected.message}
            </p>
            <div className="mt-6 flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageInquiries;
