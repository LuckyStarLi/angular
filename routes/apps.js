const express = require('express');
const App = require('../models/App');
const auth = require('../middleware/auth');

const router = express.Router();

// Create a new app
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, type, templateId } = req.body;

    const newApp = new App({
      userId: req.userId,
      title,
      description,
      type,
      templateId,
      settings: {
        theme: {
          primaryColor: '#007bff',
          secondaryColor: '#6c757d',
          fontFamily: 'Arial, sans-serif'
        },
        features: {
          contactForm: false,
          gallery: false,
          blogSection: false,
          socialLinks: false
        }
      }
    });

    const app = await newApp.save();
    res.status(201).json(app);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all user's apps
router.get('/', auth, async (req, res) => {
  try {
    const apps = await App.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .populate('userId', 'username email');
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get a specific app by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const app = await App.findOne({ _id: req.params.id, userId: req.userId });
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }
    res.json(app);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update an app
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, description, type, settings, content, status } = req.body;
    
    const app = await App.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { 
        ...(title && { title }),
        ...(description && { description }),
        ...(type && { type }),
        ...(settings && { settings }),
        ...(content && { content }),
        ...(status && { status }),
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }

    res.json(app);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete an app
router.delete('/:id', auth, async (req, res) => {
  try {
    const app = await App.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    
    if (!app) {
      return res.status(404).json({ message: 'App not found' });
    }

    res.json({ message: 'App deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;