const mongoose = require('mongoose');

const serviceCenterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide service center name'],
    trim: true
  },
  address: {
    type: String,
    required: [true, 'Please provide service center address']
  },
  city: {
    type: String,
    required: [true, 'Please provide city'],
    default: 'Mumbai'
  },
  phone: {
    type: String,
    required: [true, 'Please provide phone number']
  },
  email: {
    type: String,
    required: [true, 'Please provide email']
  },
  workingHours: {
    type: String,
    default: '9:00 AM - 6:00 PM'
  },
  services: [
    {
      type: String,
      enum: ['Oil Change', 'Tire Replacement', 'Battery Change', 'General Checkup', 'Brake Service', 'Engine Repair']
    }
  ],
  rating: {
    type: Number,
    default: 4.5,
    min: 0,
    max: 5
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ServiceCenter', serviceCenterSchema);
