const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

const sendAuth = (res, status, user) =>
  res.status(status).json({ token: signToken(user._id), user: publicUser(user) });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};
  const user = await User.create({ name, email, password }); // password hashed in model hook
  sendAuth(res, 201, user);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) throw new AppError('Email and password are required', 400);

  // String() blocks NoSQL-injection payloads like { "$gt": "" }
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  const ok = user && (await user.comparePassword(String(password)));
  if (!ok) throw new AppError('Invalid email or password', 401); // same message for both cases

  sendAuth(res, 200, user);
});

exports.me = (req, res) => res.json({ user: publicUser(req.user) });
