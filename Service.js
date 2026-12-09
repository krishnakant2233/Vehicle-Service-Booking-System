const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide service name'],
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide service description']
  },
  basePrice: {
    type: Number,
    required: [true, 'Please provide base price']
  },
  estimatedTime: {
    type: String,
    required: [true, 'Please provide estimated time'],
    default: '1 hour'
  },
  category: {
    type: String,
    enum: ['Scooty', 'Bike', 'Both'],
    default: 'Both'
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

module.exports = mongoose.model('Service', serviceSchema);
