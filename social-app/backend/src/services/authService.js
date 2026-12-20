const User = require('../models/User');
const { generateToken } = require('../utils/tokenUtils');

function formatUser(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    profileImageUrl: user.profileImageUrl || '',
    createdAt: user.createdAt,
  };
}

async function signupUser({ username, email, password, profileImageUrl = '' }) {
  if (!username || !email || !password) {
    const err = new Error('Username, email, and password are required.');
    err.statusCode = 400;
    throw err;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    const err = new Error('An account with this email already exists.');
    err.statusCode = 409;
    throw err;
  }

  const user = await User.create({
    username: username.trim(),
    email: normalizedEmail,
    password,
    profileImageUrl: profileImageUrl.trim(),
  });

  const token = generateToken(user._id);
  return { token, user: formatUser(user) };
}

async function loginUser({ email, password }) {
  if (!email || !password) {
    const err = new Error('Email and password are required.');
    err.statusCode = 400;
    throw err;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  const token = generateToken(user._id);
  return { token, user: formatUser(user) };
}

module.exports = { formatUser, signupUser, loginUser };
