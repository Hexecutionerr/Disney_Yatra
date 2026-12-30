import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Verifies the JWT Bearer token and attaches the authenticated user to req.user
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      const error = new Error("Not authorized: missing Bearer token");
      error.statusCode = 401;
      return next(error);
    }

    const token = authHeader.split(" ")[1]?.trim();

    if (!token) {
      const error = new Error("Not authorized: invalid token format");
      error.statusCode = 401;
      return next(error);
    }

    if (!process.env.JWT_SECRET) {
      const error = new Error("Server authentication configuration error");
      error.statusCode = 500;
      return next(error);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      const error = new Error("Not authorized: user no longer exists");
      error.statusCode = 401;
      return next(error);
    }

    req.user = user;
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      const error = new Error("Not authorized: token expired");
      error.statusCode = 401;
      return next(error);
    }

    if (err.name === "JsonWebTokenError") {
      const error = new Error("Not authorized: invalid token");
      error.statusCode = 401;
      return next(error);
    }

    return next(err);
  }
};

// Optional JWT auth — attaches req.user if a valid Bearer token is provided,
// otherwise continues silently as a guest user.
export const optionalProtect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ") || !process.env.JWT_SECRET) {
      return next();
    }

    const token = authHeader.split(" ")[1]?.trim();
    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid/expired token on optional-auth public routes
  }
  return next();
};
