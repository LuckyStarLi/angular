const mongoose = require('mongoose');

const appSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    enum: ['business-card', 'company-profile', 'mini-shop', 'blog', 'portfolio', 'other'],
    required: true
  },
  templateId: {
    type: String,
    required: true
  },
  domain: {
    type: String,
    unique: true,
    sparse: true // Allows multiple null values but enforces uniqueness for non-null values
  },
  subdomain: {
    type: String,
    unique: true,
    sparse: true // Allows multiple null values but enforces uniqueness for non-null values
  },
  settings: {
    theme: {
      primaryColor: { type: String, default: '#007bff' },
      secondaryColor: { type: String, default: '#6c757d' },
      fontFamily: { type: String, default: 'Arial, sans-serif' }
    },
    features: {
      contactForm: { type: Boolean, default: false },
      gallery: { type: Boolean, default: false },
      blogSection: { type: Boolean, default: false },
      socialLinks: { type: Boolean, default: false }
    }
  },
  content: {
    sections: [{
      id: String,
      type: String, // header, hero, about, services, products, contact, footer, etc.
      data: mongoose.Schema.Types.Mixed // Content data specific to each section
    }]
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  purchaseStatus: {
    isPurchased: { type: Boolean, default: false },
    price: { type: Number, default: 0 },
    purchasedAt: Date,
    transactionId: String
  },
  analytics: {
    views: { type: Number, default: 0 },
    visitors: { type: Number, default: 0 }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('App', appSchema);