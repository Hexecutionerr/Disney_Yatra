import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Edit3, Star, Trash2 } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { reviewService } from "../../services/travelServices";
import { formatDate } from "../../utils/formatters";
import Button from "../common/Button";
import Input from "../common/Input";
import StatusBadge from "../common/StatusBadge";
import { EmptyState } from "../common/StateFeedback";

const StarPicker = ({ value, onChange }) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        onClick={() => onChange(star)}
        className="rounded p-1 transition hover:scale-110"
        aria-label={`Rate ${star} stars`}
      >
        <Star
          className={`h-6 w-6 ${
            star <= value ? "fill-sunset text-sunset" : "text-slate-300"
          }`}
        />
      </button>
    ))}
    <span className="ml-2 text-sm font-semibold text-ocean">{value}/5</span>
  </div>
);

const ReviewSection = ({ packageId, reviews, onReviewsChanged }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);

  const resetForm = () => {
    setRating(5);
    setComment("");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    if (comment.trim().length < 5) {
      setError("Please write at least 5 characters for your review.");
      return;
    }

    try {
      setSubmitting(true);
      if (editingId) {
        const res = await reviewService.update(editingId, {
          rating,
          comment: comment.trim(),
        });
        setFeedback(
          res.message || "Review updated and submitted for admin re-approval."
        );
      } else {
        const res = await reviewService.create({
          packageId,
          rating,
          comment: comment.trim(),
        });
        setFeedback(
          res.message || "Review submitted and is pending admin approval."
        );
      }
      resetForm();
      if (onReviewsChanged) onReviewsChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (review) => {
    setEditingId(review._id);
    setRating(review.rating);
    setComment(review.comment);
    setError(null);
    setFeedback(null);
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    setError(null);
    setFeedback(null);

    try {
      await reviewService.remove(reviewId);
      setFeedback("Review deleted successfully.");
      if (editingId === reviewId) resetForm();
      if (onReviewsChanged) onReviewsChanged();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-bold text-ocean">
          Traveler Reviews
        </h2>
        <span className="text-xs text-slate-500">
          Showing approved reviews only
        </span>
      </div>

      {/* Review Submission / Edit Form */}
      <div className="card-surface mt-5 p-6">
        {!isAuthenticated ? (
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-600">
              Completed this trip? Sign in to share your verified review.
            </p>
            <Link to="/login" state={{ from: location }}>
              <Button variant="outline" size="sm">
                Sign In to Review
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-ocean">
                {editingId ? "Edit Your Review" : "Write a Review"}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-medium text-slate-500 hover:text-ocean"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <p className="text-xs text-slate-500">
              Only travelers with a <strong>completed booking</strong> for this
              package can submit a review. New or edited reviews appear publicly
              after admin approval.
            </p>

            {feedback && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                {feedback}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-xs font-medium text-coral">
                {error}
              </div>
            )}

            <div>
              <span className="mb-1.5 block text-sm font-medium text-ocean">
                Your Rating
              </span>
              <StarPicker value={rating} onChange={setRating} />
            </div>

            <Input
              id="review-comment"
              name="comment"
              as="textarea"
              rows={3}
              label="Your Experience"
              placeholder="Share highlights about stays, itinerary pacing, and hospitality..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={600}
              required
            />

            <Button type="submit" variant="primary" size="md" disabled={submitting}>
              {submitting
                ? "Submitting..."
                : editingId
                  ? "Update Review"
                  : "Submit Review"}
            </Button>
          </form>
        )}
      </div>

      {/* Approved Reviews List */}
      <div className="mt-6 space-y-4">
        {reviews.length === 0 ? (
          <EmptyState
            title="No approved reviews yet"
            message="Approved traveler reviews will appear here once moderated by the admin team."
          />
        ) : (
          reviews.map((rev) => {
            const isOwner = user && rev.user?._id === user._id;
            return (
              <article key={rev._id} className="card-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-ocean">
                      {rev.user?.name || "Traveler"}
                    </span>
                    <StatusBadge status={rev.status || "approved"} />
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-sunset">
                    <Star className="h-3.5 w-3.5 fill-sunset text-sunset" />
                    {rev.rating}/5
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {rev.comment}
                </p>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                  <span>{formatDate(rev.createdAt)}</span>
                  {(isOwner || isAdmin) && (
                    <div className="flex items-center gap-3">
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => startEdit(rev)}
                          className="inline-flex items-center gap-1 font-medium text-ocean hover:text-sunset"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(rev._id)}
                        className="inline-flex items-center gap-1 font-medium text-coral hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
};

export default ReviewSection;
