const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userService = require('../services/userService');

const authController = {
  register: async (req, res) => {
    try {
      const { username, email, password } = req.body;

      // Check if user exists
      const existingUser = await userService.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ 
          errors: { email: 'An account with this email address already exists' } 
        });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create user
      const user = await userService.create({
        username,
        email,
        password: hashedPassword
      });

      // Generate JWT
      const userId = user.id || user._id;
      const token = jwt.sign(
        { id: userId },
        process.env.JWT_SECRET || 'taskflow_jwt_secret_key_2026_secure',
        { expiresIn: '1d' }
      );

      res.status(201).json({
        token,
        user: {
          id: userId,
          username: user.username,
          email: user.email,
          createdAt: user.createdAt
        }
      });
    } catch (error) {
      console.error('Registration Error:', error);
      res.status(500).json({ message: 'Internal server error during registration' });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await userService.findByEmail(email);
      if (!user) {
        return res.status(400).json({ 
          message: 'Invalid email or password combination' 
        });
      }

      // Compare password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ 
          message: 'Invalid email or password combination' 
        });
      }

      // Generate JWT
      const userId = user.id || user._id;
      const token = jwt.sign(
        { id: userId },
        process.env.JWT_SECRET || 'taskflow_jwt_secret_key_2026_secure',
        { expiresIn: '1d' }
      );

      res.status(200).json({
        token,
        user: {
          id: userId,
          username: user.username,
          email: user.email,
          createdAt: user.createdAt
        }
      });
    } catch (error) {
      console.error('Login Error:', error);
      res.status(500).json({ message: 'Internal server error during login' });
    }
  },

  getProfile: async (req, res) => {
    try {
      const user = await userService.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Convert Mongoose document if needed, fallback already handles stripping password and returning clean obj
      const userId = user.id || user._id;
      res.status(200).json({
        id: userId,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt
      });
    } catch (error) {
      console.error('Get Profile Error:', error);
      res.status(500).json({ message: 'Internal server error retrieving profile' });
    }
  },

  updateProfile: async (req, res) => {
    try {
      const { username } = req.body;
      if (!username || username.trim().length < 2) {
        return res.status(400).json({ 
          errors: { username: 'Username must be at least 2 characters long' } 
        });
      }

      const updatedUser = await userService.update(req.user.id, { username: username.trim() });
      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found' });
      }

      const userId = updatedUser.id || updatedUser._id;
      res.status(200).json({
        id: userId,
        username: updatedUser.username,
        email: updatedUser.email,
        createdAt: updatedUser.createdAt
      });
    } catch (error) {
      console.error('Update Profile Error:', error);
      res.status(500).json({ message: 'Internal server error updating profile' });
    }
  }
};

module.exports = authController;
