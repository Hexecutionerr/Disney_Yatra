import User from "../models/User.js";
import Package from "../models/Package.js";
import generateToken from "../utils/generateToken.js";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
  createdAt: user.createdAt,
});

// @route   POST /api/auth/register
// @desc    Register a new customer account (never allows self-assigned admin role)
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      const error = new Error("Name, email, and password are required");
      error.statusCode = 400;
      return next(error);
    }

    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60) {
      const error = new Error("Name must be between 2 and 60 characters");
      error.statusCode = 400;
      return next(error);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!emailRegex.test(normalizedEmail)) {
      const error = new Error("Please provide a valid email address");
      error.statusCode = 400;
      return next(error);
    }

    if (typeof password !== "string" || password.length < 6) {
      const error = new Error("Password must be at least 6 characters long");
      error.statusCode = 400;
      return next(error);
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      const error = new Error("An account with this email already exists");
      error.statusCode = 409;
      return next(error);
    }

    // Explicitly set role to "customer" so clients cannot pass role: "admin"
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: typeof phone === "string" ? phone.trim() : "",
      role: "customer",
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        token,
        user: formatUserResponse(user),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @route   POST /api/auth/login
// @desc    Authenticate user and return JWT token
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const error = new Error("Email and password are required");
      error.statusCode = 400;
      return next(error);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!emailRegex.test(normalizedEmail)) {
      const error = new Error("Please provide a valid email address");
      error.statusCode = 400;
      return next(error);
    }

    // Explicitly select password because User schema has select: false
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      return next(error);
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: formatUserResponse(user),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @route   GET /api/auth/me
// @desc    Get the currently authenticated user's profile
// @access  Private (customer or admin)
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: formatUserResponse(req.user),
  });
};

// @route   PATCH /api/auth/me
// @desc    Update the currently authenticated user's profile (name and phone only)
// @access  Private (customer or admin)
export const updateMe = async (req, res, next) => {
  try {
    const { name, phone } = req.body;

    if (name === undefined && phone === undefined) {
      const error = new Error("Please provide name or phone to update");
      error.statusCode = 400;
      return next(error);
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      return next(error);
    }

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60) {
        const error = new Error("Name must be between 2 and 60 characters");
        error.statusCode = 400;
        return next(error);
      }
      user.name = name.trim();
    }

    if (phone !== undefined) {
      if (typeof phone !== "string" || phone.trim().length > 20) {
        const error = new Error("Phone number cannot exceed 20 characters");
        error.statusCode = 400;
        return next(error);
      }
      user.phone = phone.trim();
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: formatUserResponse(user),
    });
  } catch (error) {
    return next(error);
  }
};

// @route   GET /api/auth/wishlist
// @desc    Get logged-in user's saved tour packages
// @access  Private
export const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "wishlist",
      match: { isActive: true },
    });

    return res.status(200).json({
      success: true,
      data: user?.wishlist || [],
    });
  } catch (error) {
    return next(error);
  }
};

// @route   POST /api/auth/wishlist/:packageId
// @desc    Toggle a package inside the logged-in user's wishlist
// @access  Private
export const toggleWishlist = async (req, res, next) => {
  try {
    const { packageId } = req.params;
    const pkgExists = await Package.exists({ _id: packageId, isActive: true });
    if (!pkgExists) {
      const error = new Error("Package not found");
      error.statusCode = 404;
      return next(error);
    }

    const user = await User.findById(req.user._id);
    const alreadySaved = user.wishlist.some((id) => id.toString() === packageId);

    if (alreadySaved) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== packageId);
    } else {
      user.wishlist.push(packageId);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: alreadySaved ? "Removed from saved trips" : "Saved to your wishlist",
      data: {
        saved: !alreadySaved,
        wishlist: user.wishlist,
      },
    });
  } catch (error) {
    return next(error);
  }
};
