import mongoose from "mongoose";
import Package from "../models/Package.js";
import Booking from "../models/Booking.js";
import { createSlug } from "../utils/helpers.js";

const SORT_OPTIONS = {
  price_asc: { pricePerPerson: 1 },
  price_desc: { pricePerPerson: -1 },
  rating_desc: { averageRating: -1, reviewCount: -1 },
  newest: { createdAt: -1 },
};

// @route   GET /api/packages
// @desc    Browse active tour packages with search, filters, sorting & pagination
// @access  Public
export const getPackages = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      maxDays,
      featured,
      sort = "newest",
      page = "1",
      limit = "9",
    } = req.query;

    const filter = { isActive: true };

    if (search && String(search).trim()) {
      const searchRegex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { title: searchRegex },
        { destination: searchRegex },
        { country: searchRegex },
      ];
    }

    if (category && String(category).trim()) {
      filter.category = String(category).trim();
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerPerson = {};
      if (minPrice !== undefined && !Number.isNaN(Number(minPrice))) {
        filter.pricePerPerson.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !Number.isNaN(Number(maxPrice))) {
        filter.pricePerPerson.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.pricePerPerson).length === 0) {
        delete filter.pricePerPerson;
      }
    }

    if (maxDays !== undefined && !Number.isNaN(Number(maxDays))) {
      filter.durationDays = { $lte: Number(maxDays) };
    }

    if (featured === "true") {
      filter.isFeatured = true;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;
    const sortQuery = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

    const [packages, total] = await Promise.all([
      Package.find(filter).sort(sortQuery).skip(skip).limit(limitNum),
      Package.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        packages,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @route   GET /api/packages/:slug
// @desc    Get a single active package by URL slug OR MongoDB ObjectId
// @access  Public
export const getPackageBySlugOrId = async (req, res, next) => {
  try {
    const param = String(req.params.slug || "").trim();
    const query = mongoose.Types.ObjectId.isValid(param)
      ? { _id: param, isActive: true }
      : { slug: param.toLowerCase(), isActive: true };

    const tourPackage = await Package.findOne(query);

    if (!tourPackage) {
      const error = new Error("Package not found");
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      data: tourPackage,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   POST /api/packages
// @desc    Create a new tour package
// @access  Admin only
export const createPackage = async (req, res, next) => {
  try {
    const {
      title,
      slug,
      destination,
      country,
      category,
      durationDays,
      pricePerPerson,
      maxGroupSize,
      description,
      highlights,
      inclusions,
      exclusions,
      itinerary,
      images,
      availableDates,
      isFeatured,
      isActive,
    } = req.body;

    if (!title || !destination || !category || durationDays === undefined || pricePerPerson === undefined || !description) {
      const error = new Error(
        "title, destination, category, durationDays, pricePerPerson, and description are required"
      );
      error.statusCode = 400;
      return next(error);
    }

    const generatedSlug = createSlug(slug || title);
    if (!generatedSlug) {
      const error = new Error("Could not generate a valid slug from the title");
      error.statusCode = 400;
      return next(error);
    }

    const existing = await Package.findOne({ slug: generatedSlug });
    if (existing) {
      const error = new Error("A package with this slug already exists");
      error.statusCode = 409;
      return next(error);
    }

    const newPackage = await Package.create({
      title,
      slug: generatedSlug,
      destination,
      country,
      category,
      durationDays,
      pricePerPerson,
      maxGroupSize,
      description,
      highlights,
      inclusions,
      exclusions,
      itinerary,
      images,
      availableDates,
      isFeatured: Boolean(isFeatured),
      isActive: isActive === undefined ? true : Boolean(isActive),
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Package created successfully",
      data: newPackage,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   PUT /api/packages/:id
// @desc    Update an existing tour package by ID
// @access  Admin only
export const updatePackage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error("Invalid package ID");
      error.statusCode = 400;
      return next(error);
    }

    const tourPackage = await Package.findById(id);
    if (!tourPackage) {
      const error = new Error("Package not found");
      error.statusCode = 404;
      return next(error);
    }

    const allowedFields = [
      "title",
      "slug",
      "destination",
      "country",
      "category",
      "durationDays",
      "pricePerPerson",
      "maxGroupSize",
      "description",
      "highlights",
      "inclusions",
      "exclusions",
      "itinerary",
      "images",
      "availableDates",
      "isFeatured",
      "isActive",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "slug") {
          tourPackage.slug = createSlug(req.body.slug);
        } else {
          tourPackage[field] = req.body[field];
        }
      }
    });

    await tourPackage.save();

    return res.status(200).json({
      success: true,
      message: "Package updated successfully",
      data: tourPackage,
    });
  } catch (error) {
    return next(error);
  }
};

// @route   DELETE /api/packages/:id
// @desc    Delete a package (rejects with 409 if bookings reference it)
// @access  Admin only
export const deletePackage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error("Invalid package ID");
      error.statusCode = 400;
      return next(error);
    }

    const tourPackage = await Package.findById(id);
    if (!tourPackage) {
      const error = new Error("Package not found");
      error.statusCode = 404;
      return next(error);
    }

    const bookingExists = await Booking.exists({ package: id });
    if (bookingExists) {
      const error = new Error(
        "Cannot delete package because existing bookings reference it. Set isActive to false instead."
      );
      error.statusCode = 409;
      return next(error);
    }

    await tourPackage.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Package deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};
