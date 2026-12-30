import { useCallback, useEffect, useState } from "react";
import { Check, Star, Trash2, X } from "lucide-react";
import { adminService } from "../../services/travelServices";
import { formatDate } from "../../utils/formatters";
import Button from "../../components/common/Button";
import StatusBadge from "../../components/common/StatusBadge";
import { EmptyState, ErrorState, Loader } from "../../components/common/StateFeedback";

const ManageReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [statusFilter, setStatusFilter] = useState("pending");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      const res = await adminService.getReviews(params);
      setReviews(res.data?.reviews || []);
      setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0 });
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const moderate = async (reviewId, status) => {
    try {
      setBusyId(reviewId);
      setFeedback(null);
      const res = await adminService.updateReviewStatus(reviewId, status);
      setFeedback({
        type: "success",
        text: res.message || `Review marked as ${status}. Package rating recalculated.`,
      });
      await loadReviews();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Permanently delete this review?")) return;
    try {
      setBusyId(reviewId);
      setFeedback(null);
      await adminService.deleteReview(reviewId);
      setFeedback({
        type: "success",
        text: "Review deleted and package rating recalculated.",
      });
      await loadReviews();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { value: "pending", label: "Pending" },
          { value: "approved", label: "Approved" },
          { value: "rejected", label: "Rejected" },
          { value: "", label: "All Reviews" },
        ].map((tab) => (
          <button
            key={tab.value || "all"}
            type="button"
            onClick={() => {
              setStatusFilter(tab.value);
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              statusFilter === tab.value
                ? "bg-ocean text-white shadow-sm"
                : "border border-sand-border bg-white text-slate-600 hover:text-ocean"
            }`}
          >
            {tab.label}
          </button>
        ))}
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
        <Loader label="Loading reviews..." />
      ) : error ? (
        <ErrorState title="Could not load reviews" message={error} />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews in this queue"
          message="Switch status tabs to view other moderated reviews."
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <article key={rev._id} className="card-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-ocean">
                      {rev.user?.name || "Traveler"}
                    </span>
                    <StatusBadge status={rev.status} />
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-sunset">
                      <Star className="h-3.5 w-3.5 fill-sunset text-sunset" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Package: <strong className="text-ocean">{rev.package?.title || "Package"}</strong> •{" "}
                    {formatDate(rev.createdAt)}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {rev.comment}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {rev.status !== "approved" && (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busyId === rev._id}
                      onClick={() => moderate(rev._id, "approved")}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                  )}
                  {rev.status !== "rejected" && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === rev._id}
                      onClick={() => moderate(rev._id, "rejected")}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={busyId === rev._id}
                    onClick={() => handleDelete(rev._id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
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
    </div>
  );
};

export default ManageReviews;
