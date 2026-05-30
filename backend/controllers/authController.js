const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const getAdminEmails = () =>
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

const ensureAdminBootstrap = async (user) => {
  const adminEmails = getAdminEmails();

  if (adminEmails.includes(user.email)) {
    if (!user.isAdmin) {
      user = await User.findByIdAndUpdate(
        user._id,
        { isAdmin: true },
        { new: true },
      );
    }

    return user;
  }

  const hasAdmin = await User.exists({ isAdmin: true });

  if (!hasAdmin && !user.isAdmin) {
    user = await User.findByIdAndUpdate(
      user._id,
      { isAdmin: true },
      { new: true },
    );
  }

  return user;
};

const buildAuthResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin,
  token: generateToken(user._id),
});

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error("Name, email, and password are required");
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      res.status(400);
      throw new Error("User already exists");
    }

    let user = await User.create({
      name,
      email,
      password,
    });

    user = await ensureAdminBootstrap(user);
    res.status(201).json(buildAuthResponse(user));
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error("Email and password are required");
    }

    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    user = await ensureAdminBootstrap(user);
    res.status(200).json(buildAuthResponse(user));
  } catch (error) {
    next(error);
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(401);
      throw new Error("Not authorized");
    }

    const user = await ensureAdminBootstrap(req.user);

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
};
