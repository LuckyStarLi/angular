const express = require('express');
const User = require('../models/User');
const App = require('../models/App');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { firstName, lastName, bio, avatar } = req.body;
    
    const updatedFields = {};
    if (firstName) updatedFields['profile.firstName'] = firstName;
    if (lastName) updatedFields['profile.lastName'] = lastName;
    if (bio) updatedFields['profile.bio'] = bio;
    if (avatar) updatedFields['profile.avatar'] = avatar;

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updatedFields },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's apps
router.get('/apps', auth, async (req, res) => {
  try {
    const apps = await App.find({ userId: req.userId }).populate('userId', 'username email');
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's app by ID
router.get('/apps/:appId', auth, async (req, res) => {
  try {
    const app = await App.findOne({ _id: req.params.appId, userId: req.userId });
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }
    res.json(app);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;