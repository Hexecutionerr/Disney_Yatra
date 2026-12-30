import mongoose from "mongoose";
import Review from "../models/Review.js";
import Package from "../models/Package.js";

// Recalculates averageRating and reviewCount for a package using MongoDB aggregation
export const recalculatePackageRating = async (packageId) => {
  const objectId =
    typeof packageId === "string"
      ? new mongoose.Types.ObjectId(packageId)
      : packageId;

  const stats = await Review.aggregate([
    { $match: { package: objectId, status: "approved" } },
    {
      $group: {
        _id: "$package",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    const roundedRating = Math.round(stats[0].averageRating * 10) / 10;
    await Package.findByIdAndUpdate(objectId, {
      averageRating: roundedRating,
      reviewCount: stats[0].reviewCount,
    });
  } else {
    await Package.findByIdAndUpdate(objectId, {
      averageRating: 0,
      reviewCount: 0,
    });
  }
};
