const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  ownerStatus: user.ownerStatus
});

module.exports = userResponse;

