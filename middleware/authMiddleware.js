// Require user to be logged in
exports.requireAuth = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error_msg', 'Please log in to continue.');
    return res.redirect('/auth/login');
  }
  next();
};

// Require a specific role
exports.requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.session.user || !roles.includes(req.session.user.role)) {
      req.flash('error_msg', 'You do not have access to that page.');
      return res.redirect('/dashboard');
    }
    next();
  };
};