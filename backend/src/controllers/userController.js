const User = require("../models/User");

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

exports.getProfile = async (req, res) => {
  res.json({ user: req.user });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "El nombre no puede estar vacío" });
    }
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { name: name.trim() },
      { new: true, runValidators: true }
    );
    res.json({ user: updated });
  } catch (error) {
    next(error);
  }
};

exports.updateUserRoleOrStatus = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const updates = {};
    if (role && ["cliente", "admin"].includes(role)) updates.role = role;
    if (typeof isActive === "boolean") updates.isActive = isActive;

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.json({ user });
  } catch (error) {
    next(error);
  }
};
