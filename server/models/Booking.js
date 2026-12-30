import mongoose from "mongoose";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      required: [true, "Package reference is required"],
    },
    travelDate: {
      type: Date,
      required: [true, "Travel date is required"],
    },
    travelersCount: {
      type: Number,
      required: [true, "Travelers count is required"],
      min: [1, "At least 1 traveler is required"],
    },
    pricePerPersonSnapshot: {
      type: Number,
      required: true,
      min: [0, "Price snapshot cannot be negative"],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, "Total price cannot be negative"],
    },
    contactName: {
      type: String,
      required: [true, "Contact name is required"],
      trim: true,
      minlength: [2, "Contact name must be at least 2 characters long"],
      maxlength: [60, "Contact name cannot exceed 60 characters"],
    },
    contactEmail: {
      type: String,
      required: [true, "Contact email is required"],
      lowercase: true,
      trim: true,
      match: [emailRegex, "Please provide a valid contact email"],
    },
    contactPhone: {
      type: String,
      required: [true, "Contact phone is required"],
      trim: true,
      maxlength: [20, "Contact phone cannot exceed 20 characters"],
    },
    specialRequests: {
      type: String,
      trim: true,
      maxlength: [500, "Special requests cannot exceed 500 characters"],
      default: "",
    },
    bookingStatus: {
      type: String,
      enum: {
        values: ["pending", "confirmed", "cancelled", "completed"],
        message: "Invalid booking status",
      },
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: {
        values: ["pending", "paid", "refunded"],
        message: "Invalid payment status",
      },
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes matching docs/DATABASE_DESIGN.md
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ bookingStatus: 1, createdAt: -1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
