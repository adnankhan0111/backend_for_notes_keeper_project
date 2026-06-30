const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ fullName, email, phone, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: 'User created successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, userId: user._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update Password (Protected Route)
router.put('/update-password', authMiddleware, async (req, res) => {
  try {
    console.log("1. Request received"); // LOG 1
    const { currentPassword, newPassword } = req.body;
    const userId = req.userId;
    console.log("2. UserID:", userId); // LOG 2

    const user = await User.findById(userId);
    if (!user) {
      console.log("3. User NOT found"); // LOG 3
      return res.status(404).json({ message: 'User not found' });
    }
    console.log("4. User found:", user.email); // LOG 4

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      console.log("5. Current password WRONG"); // LOG 5
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    console.log("6. Current password CORRECT"); // LOG 6

    if (newPassword.length < 6) {
      console.log("7. New password too short"); // LOG 7
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();
    console.log("8. Password UPDATED successfully"); // LOG 8

    res.json({ message: 'Password updated successfully!' });
  } catch (err) {
    console.log("9. CATCH BLOCK ERROR:", err.message); // LOG 9
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;