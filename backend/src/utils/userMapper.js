function toPublicUser(user) {
  return {
    userId: user.userId,
    fullName: user.fullName,
    email: user.email,
    contactNumber: user.contactNumber,
    profilePictureUrl: user.profilePictureUrl,
    role: user.role,
    status: user.status,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

module.exports = { toPublicUser };
