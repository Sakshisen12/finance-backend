// Role clearance levels
const ROLES = {
  ADMIN: "admin",
  ANALYST: "analyst",
  VIEWER: "viewer",
};

// Mock identity provider
const authenticate = (req, res, next) => {
  const userId = req.headers.userid;
  const userRole = req.headers.role;

  req.user = {
    id: userId,
    role: userRole || ROLES.VIEWER,
  };

  next();
};

// RBAC Guard - Verifies if the user has the required clearance
const checkRole = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        status: "error",
        message: "Insufficient clearance: This action is restricted.",
      });
    }
    next();
  };
};

module.exports = { authenticate, checkRole, ROLES };