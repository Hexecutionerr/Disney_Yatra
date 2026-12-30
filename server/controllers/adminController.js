import mongoose from "mongoose";
import User from "../models/User.js";
import Package from "../models/Package.js";
import Booking from "../models/Booking.js";
import Inquiry from "../models/Inquiry.js";
import Review from "../models/Review.js";
import { recalculatePackageRating } from "../utils/recalculateRating.js";

const VALID_BOOKING_STATUSES = ["pending", "confirmed", "cancelled", "completed"];
const VALID_PAYMENT_STATUSES = ["pending", "paid", "refunded"];
const VALID_INQUIRY_STATUSES = ["new", "in_progress", "resolved"];
const VALID_REVIEW_STATUSES = ["pending", "approved", "rejected"];

// Allowed booking status transitions (terminal states: completed, cancelled)
export const ALLOWED_BOOKING_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

// @route   GET /api/admin/stats
// @desc    Fetch live dashboard metrics & booking status breakdown
// @access  Admin only
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalPackages,
      totalBookings,
      pendingBookings,
      totalUsers,
      newInquiries,
      revenueResult,
      statusAggregation,
    ] = await Promise.all([
      Package.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ bookingStatus: "pending" }),
      User.countDocuments(),
      Inquiry.countDocuments({ status: "new" }),
      Booking.aggregate([
        {
          $match: {
            bookingStatus: { $in: ["confirmed", "completed"] },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalPrice" },
          },
        },
      ]),
      Booking.aggregate([
        {
          $group: {
            _id: "$bookingStatus",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const bookingStatusCounts = {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
    };
    statusAggregation.forEach((item) => {
      if (bookingStatusCounts[item._id] !== undefined) {
        bookingStatusCounts[item._id] = item.count;
      }
    });

    const confirmedRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalPackages,
        totalBookings,
        pendingBookings,
        totalUsers,
        newInquiries,
        confirmedRevenue,
        bookingStatusCounts,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @route   GET /api/admin/packages
// @desc    List all packages (including inactive drafts)
// @access  Admin only
export const getAdminPackages = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [packages, total] = await Promise.all([
      Package.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      Package.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        packages,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @route   GET /api/admin/bookings
// @desc    List all bookings with optional ?status= filter & pagination
// @access  Admin only
export const getAdminBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && VALID_BOOKING_STATUSES.includes(String(status))) {
      filter.bookingStatus = String(status);
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("user", "name email phone")
        .populate("package", "title slug destination pricePerPerson")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        bookings,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @route   PATCH /api/admin/bookings/:id/status
// @desc    Approve, reject/cancel, complete booking or update payment status
// @access  Admin only
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { bookingStatus, paymentStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error("Invalid booking ID");
      error.statusCode = 400;
      return next(error);
    }

    if (bookingStatus === undefined && paymentStatus === undefined) {
      const error = new Error("Provide bookingStatus and/or paymentStatus to update");
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      const error = new Error("Booking not found");
      error.statusCode = 404;
      return next(error);
    }

    if (bookingStatus !== undefined) {
      if (!VALID_BOOKING_STATUSES.includes(bookingStatus)) {
        const error = new Error(
          `Invalid bookingStatus. Allowed values: ${VALID_BOOKING_STATUSES.join(", ")}`
        );
        error.statusCode = 400;
        return next(error);
      }

      if (bookingStatus !== booking.bookingStatus) {
        const allowedNext = ALLOWED_BOOKING_TRANSITIONS[booking.bookingStatus] || [];
        if (!allowedNext.includes(bookingStatus)) {
          const error = new Error(
            `Invalid status transition: cannot move booking from '${booking.bookingStatus}' to '${bookingStatus}'`
          );
          error.statusCode = 400;
          return next(error);
        }
        booking.bookingStatus = bookingStatus;
      }
    }

    if (paymentStatus !== undefined) {
      if (!VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
        const error = new Error(
          `Invalid paymentStatus. Allowed values: ${VALID_PAYMENT_STATUSES.join(", ")}`
        );
        error.statusCode = 400;
        return next(error);
      }
      booking.paymentStatus = paymentStatus;
    }

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      data: booking,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   GET /api/admin/users
// @desc    List all registered users (password hashes excluded)
// @access  Admin only
export const getAdminUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @route   GET /api/admin/inquiries
// @desc    List all customer inquiries with optional ?status= filter
// @access  Admin only
export const getAdminInquiries = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && VALID_INQUIRY_STATUSES.includes(String(status))) {
      filter.status = String(status);
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [inquiries, total] = await Promise.all([
      Inquiry.find(filter)
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Inquiry.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        inquiries,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @route   PATCH /api/admin/inquiries/:id/status
// @desc    Update inquiry status (new, in_progress, resolved)
// @access  Admin only
export const updateInquiryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error("Invalid inquiry ID");
      error.statusCode = 400;
      return next(error);
    }

    if (!VALID_INQUIRY_STATUSES.includes(status)) {
      const error = new Error(
        `Invalid inquiry status. Allowed values: ${VALID_INQUIRY_STATUSES.join(", ")}`
      );
      error.statusCode = 400;
      return next(error);
    }

    const inquiry = await Inquiry.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!inquiry) {
      const error = new Error("Inquiry not found");
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      message: "Inquiry status updated successfully",
      data: inquiry,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   GET /api/admin/reviews
// @desc    List all reviews with optional ?status= filter & pagination
// @access  Admin only
export const getAdminReviews = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && VALID_REVIEW_STATUSES.includes(String(status))) {
      filter.status = String(status);
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate("user", "name email")
        .populate("package", "title slug destination")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        reviews,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @route   PATCH /api/admin/reviews/:id/status
// @desc    Moderate a review (pending, approved, rejected) & recalculate package rating
// @access  Admin only
export const updateReviewStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error("Invalid review ID");
      error.statusCode = 400;
      return next(error);
    }

    if (!VALID_REVIEW_STATUSES.includes(status)) {
      const error = new Error(
        `Invalid review status. Allowed values: ${VALID_REVIEW_STATUSES.join(", ")}`
      );
      error.statusCode = 400;
      return next(error);
    }

    const review = await Review.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    )
      .populate("user", "name email")
      .populate("package", "title slug");

    if (!review) {
      const error = new Error("Review not found");
      error.statusCode = 404;
      return next(error);
    }

    await recalculatePackageRating(review.package._id);

    return res.status(200).json({
      success: true,
      message: `Review marked as '${status}'`,
      data: review,
    });
  } catch (error) {
    return next(error);
  }
};
