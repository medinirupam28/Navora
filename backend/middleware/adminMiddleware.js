const adminOnly = (req, res, next) => {
  if (!req.user) {
    res.status(401);
    return next(new Error("Not authorized"));
  }

  if (!req.user.isAdmin) {
    res.status(403);
    return next(new Error("Admin access required"));
  }

  next();
};

module.exports = {
  adminOnly,
};
