const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission.' });
    }

    next();
  };
};

const requireApprovedOwner = (req, res, next) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ message: 'Owner role is required.' });
  }

  if (req.user.ownerStatus !== 'approved') {
    return res.status(403).json({ message: 'Owner account is not approved yet.' });
  }

  next();
};

module.exports = { allowRoles, requireApprovedOwner };

