import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Package from "../models/Package.js";
import { generateBookingCode } from "../utils/helpers.js";

// @route   POST /api/bookings
// @desc    Create a new pending booking (server computes price & snapshot)
// @access  Private (customer or admin)
export const createBooking = async (req, res, next) => {
  try {
    const {
      packageId,
      travelDate,
      travelersCount,
      contactName,
      contactEmail,
      contactPhone,
      specialRequests,
    } = req.body;

    if (!packageId || !travelDate || !travelersCount || !contactName || !contactEmail || !contactPhone) {
      const error = new Error(
        "packageId, travelDate, travelersCount, contactName, contactEmail, and contactPhone are required"
      );
      error.statusCode = 400;
      return next(error);
    }

    if (!mongoose.Types.ObjectId.isValid(packageId)) {
      const error = new Error("Invalid package ID");
      error.statusCode = 400;
      return next(error);
    }

    const parsedDate = new Date(travelDate);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate <= new Date()) {
      const error = new Error("Travel date must be a valid future date");
      error.statusCode = 400;
      return next(error);
    }

    const count = Number(travelersCount);
    if (!Number.isInteger(count) || count < 1) {
      const error = new Error("travelersCount must be a whole number of at least 1");
      error.statusCode = 400;
      return next(error);
    }

    const tourPackage = await Package.findOne({ _id: packageId, isActive: true });
    if (!tourPackage) {
      const error = new Error("Package not found or unavailable for booking");
      error.statusCode = 404;
      return next(error);
    }

    if (count > tourPackage.maxGroupSize) {
      const error = new Error(
        `Maximum group size for this package is ${tourPackage.maxGroupSize} travelers`
      );
      error.statusCode = 400;
      return next(error);
    }

    // NEVER trust prices from req.body — always compute from database price
    const pricePerPersonSnapshot = tourPackage.pricePerPerson;
    const totalPrice = pricePerPersonSnapshot * count;

    // Generate a booking code and ensure uniqueness
    let bookingCode = generateBookingCode();
    let exists = await Booking.exists({ bookingCode });
    while (exists) {
      bookingCode = generateBookingCode();
      exists = await Booking.exists({ bookingCode });
    }

    const booking = await Booking.create({
      bookingCode,
      user: req.user._id,
      package: tourPackage._id,
      travelDate: parsedDate,
      travelersCount: count,
      pricePerPersonSnapshot,
      totalPrice,
      contactName: String(contactName).trim(),
      contactEmail: String(contactEmail).trim().toLowerCase(),
      contactPhone: String(contactPhone).trim(),
      specialRequests: typeof specialRequests === "string" ? specialRequests.trim() : "",
      bookingStatus: "pending",
      paymentStatus: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   GET /api/bookings/my
// @desc    Get all bookings belonging to the logged-in user
// @access  Private (customer or admin)
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("package", "title slug destination category durationDays images pricePerPerson")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   GET /api/bookings/:id
// @desc    Get booking details (owner or admin only)
// @access  Private (Owner or Admin)
export const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error("Invalid booking ID");
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findById(id)
      .populate("package", "title slug destination country category durationDays images pricePerPerson")
      .populate("user", "name email phone role");

    if (!booking) {
      const error = new Error("Booking not found");
      error.statusCode = 404;
      return next(error);
    }

    const isOwner = booking.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      const error = new Error("Forbidden: you can only view your own bookings");
      error.statusCode = 403;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   PATCH /api/bookings/:id/cancel
// @desc    Cancel a booking (owner or admin, only if pending or confirmed)
// @access  Private (Owner or Admin)
export const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error("Invalid booking ID");
      error.statusCode = 400;
      return next(error);
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      const error = new Error("Booking not found");
      error.statusCode = 404;
      return next(error);
    }

    const isOwner = booking.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      const error = new Error("Forbidden: you can only cancel your own bookings");
      error.statusCode = 403;
      return next(error);
    }

    if (!["pending", "confirmed"].includes(booking.bookingStatus)) {
      const error = new Error(
        `Booking cannot be cancelled because its status is already '${booking.bookingStatus}'`
      );
      error.statusCode = 400;
      return next(error);
    }

    booking.bookingStatus = "cancelled";
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    return next(error);
  }
};
