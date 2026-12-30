import Inquiry from "../models/Inquiry.js";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// @route   POST /api/inquiries
// @desc    Submit a public contact or custom trip inquiry
// @access  Public (links user ID automatically if valid JWT is attached)
export const createInquiry = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      const error = new Error("name, email, subject, and message are required");
      error.statusCode = 400;
      return next(error);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!emailRegex.test(normalizedEmail)) {
      const error = new Error("Please provide a valid email address");
      error.statusCode = 400;
      return next(error);
    }

    const inquiry = await Inquiry.create({
      user: req.user ? req.user._id : null,
      name: String(name).trim(),
      email: normalizedEmail,
      phone: typeof phone === "string" ? phone.trim() : "",
      subject: String(subject).trim(),
      message: String(message).trim(),
      status: "new",
    });

    return res.status(201).json({
      success: true,
      message: "Inquiry submitted successfully. Our team will get back to you soon.",
      data: inquiry,
    });
  } catch (error) {
    return next(error);
  }
};
