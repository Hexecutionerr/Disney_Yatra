import mongoose from "mongoose";
import Review from "../models/Review.js";
import Booking from "../models/Booking.js";
import Package from "../models/Package.js";
import { recalculatePackageRating } from "../utils/recalculateRating.js";

// @route   GET /api/reviews/package/:packageId
// @desc    Get all reviews for a specific package
// @access  Public
export const getPackageReviews = async (req, res, next) => {
  try {
    const { packageId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(packageId)) {
      const error = new Error("Invalid package ID");
      error.statusCode = 400;
      return next(error);
    }

    const reviews = await Review.find({ package: packageId, status: "approved" })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   POST /api/reviews
// @desc    Submit a review (only customers with a completed booking for this package)
// @access  Private (customer or admin)
export const createReview = async (req, res, next) => {
  try {
    const { packageId, rating, comment } = req.body;

    if (!packageId || rating === undefined || !comment) {
      const error = new Error("packageId, rating, and comment are required");
      error.statusCode = 400;
      return next(error);
    }

    if (!mongoose.Types.ObjectId.isValid(packageId)) {
      const error = new Error("Invalid package ID");
      error.statusCode = 400;
      return next(error);
    }

    const numericRating = Number(rating);
    if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      const error = new Error("Rating must be a number between 1 and 5");
      error.statusCode = 400;
      return next(error);
    }

    const packageExists = await Package.exists({ _id: packageId });
    if (!packageExists) {
      const error = new Error("Package not found");
      error.statusCode = 404;
      return next(error);
    }

    // Eligibility check: customer must have at least one COMPLETED booking for this package
    const completedBooking = await Booking.exists({
      user: req.user._id,
      package: packageId,
      bookingStatus: "completed",
    });

    if (!completedBooking) {
      const error = new Error(
        "Only customers with a completed booking for this package can submit a review"
      );
      error.statusCode = 403;
      return next(error);
    }

    const existingReview = await Review.exists({
      user: req.user._id,
      package: packageId,
    });
    if (existingReview) {
      const error = new Error("You have already reviewed this package");
      error.statusCode = 409;
      return next(error);
    }

    const review = await Review.create({
      user: req.user._id,
      package: packageId,
      rating: numericRating,
      comment: String(comment).trim(),
      status: "pending",
    });

    await recalculatePackageRating(packageId);

    const populated = await review.populate("user", "name");

    return res.status(201).json({
      success: true,
      message: "Review submitted and is pending admin approval",
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   PUT /api/reviews/:id
// @desc    Update own review
// @access  Private (Owner only)
export const updateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error("Invalid review ID");
      error.statusCode = 400;
      return next(error);
    }

    const review = await Review.findById(id);
    if (!review) {
      const error = new Error("Review not found");
      error.statusCode = 404;
      return next(error);
    }

    if (review.user.toString() !== req.user._id.toString()) {
      const error = new Error("Forbidden: you can only edit your own reviews");
      error.statusCode = 403;
      return next(error);
    }

    if (rating !== undefined) {
      const numericRating = Number(rating);
      if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
        const error = new Error("Rating must be a number between 1 and 5");
        error.statusCode = 400;
        return next(error);
      }
      review.rating = numericRating;
    }

    if (comment !== undefined) {
      review.comment = String(comment).trim();
    }

    // Edited reviews return to pending moderation before being shown publicly again
    review.status = "pending";

    await review.save();
    await recalculatePackageRating(review.package);

    const populated = await review.populate("user", "name");

    return res.status(200).json({
      success: true,
      message: "Review updated and is pending admin approval",
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   DELETE /api/reviews/:id
// @desc    Delete a review (owner or admin moderation)
// @access  Private (Owner or Admin)
export const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error("Invalid review ID");
      error.statusCode = 400;
      return next(error);
    }

    const review = await Review.findById(id);
    if (!review) {
      const error = new Error("Review not found");
      error.statusCode = 404;
      return next(error);
    }

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      const error = new Error("Forbidden: you do not have permission to delete this review");
      error.statusCode = 403;
      return next(error);
    }

    const packageId = review.package;
    await review.deleteOne();
    await recalculatePackageRating(packageId);

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};
