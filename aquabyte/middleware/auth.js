const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized - Please login to access this resource'
    });
  }
  next();
};

module.exports = requireAuth;
