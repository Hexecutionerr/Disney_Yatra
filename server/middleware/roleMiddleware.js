// Restricts access to users whose role matches one of the allowed roles
export const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    const error = new Error("Not authorized: authentication required");
    error.statusCode = 401;
    return next(error);
  }

  if (!allowedRoles.includes(req.user.role)) {
    const error = new Error("Forbidden: you do not have permission to perform this action");
    error.statusCode = 403;
    return next(error);
  }

  return next();
};
