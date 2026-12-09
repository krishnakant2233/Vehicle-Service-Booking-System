const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vehicleType: {
    type: String,
    enum: ['Scooty', 'Bike'],
    required: [true, 'Please specify vehicle type']
  },
  registrationNumber: {
    type: String,
    required: [true, 'Please provide registration number'],
    unique: true,
    uppercase: true
  },
  modelName: {
    type: String,
    required: [true, 'Please provide model name']
  },
  manufacturingYear: {
    type: Number,
    required: [true, 'Please provide manufacturing year']
  },
  color: {
    type: String,
    trim: true
  },
  lastServiceDate: {
    type: Date
  },
  nextServiceDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Vehicle', vehicleSchema);
