const express = require("express");

const {
  register,
  login,
  forgotPassword,
  resetPassword
} = require("../controllers/authController");

const router = express.Router();

// Register User
router.post("/register", register);

// Login User
router.post("/login", login);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password
router.post("/reset-password/:token", resetPassword);

module.exports = router;