const User = require('../models/userModel');

// @desc    Register a new user
// @route   POST /api/users/register
exports.register = async (req, res, next) => {
  const { username, password, role } = req.body;

  try {
    // Create user in the database
    const user = await User.create({
      username,
      password,
      role,
    });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    // Handle errors, e.g., if the username is already taken
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc    Login user
// @route   POST /api/users/login
exports.login = async (req, res, next) => {
  const { username, password } = req.body;

  // Validate email & password
  if (!username || !password) {
    return res.status(400).json({ success: false, msg: 'Please provide a username and password' });
  }

  // Check for user
  const user = await User.findOne({ username }).select('+password');

  if (!user) {
    return res.status(401).json({ success: false, msg: 'Invalid credentials' });
  }

  // Check if password matches
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return res.status(401).json({ success: false, msg: 'Invalid credentials' });
  }

  sendTokenResponse(user, 200, res);
};

// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  const userData = {
      id: user._id,
      username: user.username,
      role: user.role,
  };

  res
    .status(statusCode)
    .json({ success: true, token, user: userData });
};