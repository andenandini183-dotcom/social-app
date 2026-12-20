const authService = require('../services/authService');

async function signup(req, res, next) {
  try {
    const result = await authService.signupUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res) {
  res.status(200).json({ user: authService.formatUser(req.user) });
}

module.exports = { signup, login, getMe };
