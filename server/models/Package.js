import mongoose from "mongoose";

const itineraryItemSchema = new mongoose.Schema(
  {
    dayNumber: {
      type: Number,
      required: [true, "Day number is required"],
      min: [1, "Day number must be at least 1"],
    },
    title: {
      type: String,
      required: [true, "Day title is required"],
      trim: true,
      maxlength: [120, "Day title cannot exceed 120 characters"],
    },
    description: {
      type: String,
      required: [true, "Day description is required"],
      trim: true,
      maxlength: [1000, "Day description cannot exceed 1000 characters"],
    },
  },
  { _id: false }
);

const packageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Package title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters long"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      required: [true, "Package slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    destination: {
      type: String,
      required: [true, "Destination is required"],
      trim: true,
    },
    country: {
      type: String,
      required: [true, "Country is required"],
      trim: true,
      default: "India",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: [
          "Family",
          "Adventure",
          "Honeymoon",
          "Heritage",
          "Beach",
          "Hill Station",
        ],
        message: "Invalid package category",
      },
    },
    durationDays: {
      type: Number,
      required: [true, "Duration in days is required"],
      min: [1, "Duration must be at least 1 day"],
      max: [30, "Duration cannot exceed 30 days"],
    },
    pricePerPerson: {
      type: Number,
      required: [true, "Price per person is required"],
      min: [0, "Price cannot be negative"],
    },
    maxGroupSize: {
      type: Number,
      required: [true, "Maximum group size is required"],
      min: [1, "Group size must be at least 1"],
      max: [50, "Group size cannot exceed 50"],
      default: 12,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [20, "Description must be at least 20 characters long"],
    },
    highlights: {
      type: [String],
      default: [],
    },
    inclusions: {
      type: [String],
      default: [],
    },
    exclusions: {
      type: [String],
      default: [],
    },
    itinerary: {
      type: [itineraryItemSchema],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    availableDates: {
      type: [Date],
      default: [],
    },
    averageRating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be less than 0"],
      max: [5, "Rating cannot exceed 5"],
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: [0, "Review count cannot be negative"],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes matching docs/DATABASE_DESIGN.md for fast filtering, sorting & search
packageSchema.index({ isActive: 1, category: 1, pricePerPerson: 1 });
packageSchema.index({ isActive: 1, isFeatured: 1 });
packageSchema.index({ title: "text", destination: "text", country: "text" });

const Package = mongoose.model("Package", packageSchema);

export default Package;
