require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Serve static files
app.use(express.static('.'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Root endpoint
app.get('/', (req, res) => {
  res.sendFile('index.html', { root: '.' });
});

// API info endpoint
app.get('/api', (req, res) => {
  res.json({ 
    message: 'FixMyRide API', 
    version: '1.0.0',
    endpoints: {
      auth: ['POST /api/auth/register', 'POST /api/auth/login'],
      user: ['GET /api/user/profile', 'PUT /api/user/profile'],
      vehicles: ['POST /api/vehicles', 'GET /api/vehicles', 'GET /api/vehicles/:id'],
      bookings: ['POST /api/bookings', 'GET /api/bookings', 'GET /api/bookings/:id', 'PUT /api/bookings/:id', 'DELETE /api/bookings/:id'],
      payments: ['POST /api/payments', 'GET /api/payments'],
      serviceCenters: ['GET /api/service-centers', 'GET /api/service-centers/:id', 'POST /api/service-centers'],
      admin: ['GET /api/admin/dashboard', 'GET /api/admin/users', 'PUT /api/admin/users/:id', 'POST /api/admin/create-user', 'GET /api/admin/all-bookings', 'PUT /api/admin/assign-staff/:bookingId'],
      staff: ['GET /api/staff/assigned-bookings']
    }
  });
});

// Database Connection
let dbConnected = false;

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vsbs';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 4000,
      connectTimeoutMS: 4000
    });
    dbConnected = true;
    console.log('✓ MongoDB connected successfully');
  } catch (error) {
    dbConnected = false;
    console.warn('⚠ MongoDB connection warning:', error.message);
    console.log('⚠ Starting app without database...');
    console.log('ℹ To use database: Start MongoDB with: mongod');
    console.log('ℹ Or configure MongoDB Atlas in .env file');
  }
};

// Models
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  phone: { type: String, required: true, match: /^[0-9]{10}$/ },
  address: { type: String, trim: true },
  city: { type: String, trim: true },
  preferredServiceTime: { type: String, enum: ['Morning (6AM-12PM)', 'Afternoon (12PM-5PM)', 'Evening (5PM-10PM)', 'No Preference'], default: 'No Preference' },
  role: { type: String, enum: ['user', 'staff', 'admin'], default: 'user' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const vehicleSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicleType: { type: String, enum: ['Scooty', 'Bike'], required: true },
  registrationNumber: { type: String, required: true, unique: true, uppercase: true },
  modelName: { type: String, required: true },
  manufacturingYear: { type: Number, required: true },
  color: { type: String, trim: true },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  createdAt: { type: Date, default: Date.now }
});

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  serviceType: { type: String, required: true },
  serviceLocation: { type: String, enum: ['Doorstep', 'Service Center'], required: true },
  bookingDate: { type: Date, required: true },
  bookingTime: { type: String, required: true },
  notes: { type: String, trim: true },
  status: { type: String, enum: ['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'], default: 'Pending' },
  assignedStaff: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  staffNotes: { type: String, trim: true },
  estimatedCost: { type: Number, default: 0 },
  finalCost: { type: Number, default: 0 },
  paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now },
  completedAt: { type: Date }
});

const paymentSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['Credit Card', 'Debit Card', 'UPI', 'Net Banking', 'Cash'], required: true },
  transactionId: { type: String, unique: true, sparse: true },
  status: { type: String, enum: ['Pending', 'Completed', 'Failed'], default: 'Pending' },
  paidAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

const serviceCenterSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  address: { type: String, required: true },
  city: { type: String, required: true, default: 'Mumbai' },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  workingHours: { type: String, default: '9:00 AM - 6:00 PM' },
  services: [String],
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Vehicle = mongoose.model('Vehicle', vehicleSchema);
const Booking = mongoose.model('Booking', bookingSchema);
const Payment = mongoose.model('Payment', paymentSchema);
const ServiceCenter = mongoose.model('ServiceCenter', serviceCenterSchema);

// Authentication Middleware
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ error: 'User not found' });
    
    req.userId = user._id;
    req.userRole = user.role;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Role-based authorization
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.userRole)) {
    return res.status(403).json({ error: 'Access denied' });
  }
  next();
};

// ==================== AUTH ROUTES ====================

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone, city } = req.body;
    
    if (!name || !email || !password || !phone) {
      return res.status(400).json({ error: 'All fields required' });
    }
    
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'Email already exists' });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      city,
      role: 'user'
    });
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '7d' });
    res.status(201).json({ message: 'Registered successfully', token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(401).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '7d' });
    res.json({ message: 'Login successful', token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== USER ROUTES ====================

app.get('/api/user/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/user/profile', auth, async (req, res) => {
  try {
    const { name, phone, address, city } = req.body;
    const user = await User.findByIdAndUpdate(req.userId, { name, phone, address, city }, { new: true });
    res.json({ message: 'Profile updated', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== VEHICLE ROUTES ====================

app.post('/api/vehicles', auth, authorize('user', 'admin'), async (req, res) => {
  try {
    const { vehicleType, registrationNumber, modelName, manufacturingYear, color } = req.body;
    
    if (!vehicleType || !registrationNumber || !modelName || !manufacturingYear) {
      return res.status(400).json({ error: 'All fields required' });
    }
    
    const vehicle = await Vehicle.create({
      userId: req.userId,
      vehicleType,
      registrationNumber: registrationNumber.toUpperCase(),
      modelName,
      manufacturingYear,
      color
    });
    
    res.status(201).json({ message: 'Vehicle added successfully', vehicle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/vehicles', auth, async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ userId: req.userId });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/vehicles/:id', auth, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle || vehicle.userId.toString() !== req.userId.toString()) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== BOOKING ROUTES ====================

app.post('/api/bookings', auth, authorize('user'), async (req, res) => {
  try {
    const { vehicleId, serviceType, serviceLocation, bookingDate, bookingTime, notes, estimatedCost } = req.body;
    
    if (!vehicleId || !serviceType || !serviceLocation || !bookingDate || !bookingTime) {
      return res.status(400).json({ error: 'All fields required' });
    }
    
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle || vehicle.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Vehicle not found or unauthorized' });
    }
    
    const booking = await Booking.create({
      userId: req.userId,
      vehicleId,
      serviceType,
      serviceLocation,
      bookingDate: new Date(bookingDate),
      bookingTime,
      notes,
      estimatedCost: estimatedCost || 500
    });
    
    res.status(201).json({ message: 'Booking created successfully', booking });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/bookings', auth, async (req, res) => {
  try {
    let query = {};
    if (req.userRole === 'user') {
      query = { userId: req.userId };
    } else if (req.userRole === 'staff') {
      query = { assignedStaff: req.userId };
    }
    
    const bookings = await Booking.find(query)
      .populate('userId', 'name email phone')
      .populate('vehicleId', 'vehicleType registrationNumber modelName')
      .populate('assignedStaff', 'name email');
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/bookings/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('vehicleId')
      .populate('assignedStaff', 'name email');
    
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    
    if (req.userRole === 'user' && booking.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/bookings/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    
    if (req.userRole === 'user' && booking.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const { status, staffNotes, finalCost, assignedStaff } = req.body;
    
    if (status) booking.status = status;
    if (staffNotes && req.userRole === 'staff') booking.staffNotes = staffNotes;
    if (finalCost && req.userRole === 'staff') booking.finalCost = finalCost;
    if (assignedStaff && req.userRole === 'admin') booking.assignedStaff = assignedStaff;
    
    if (status === 'Completed') booking.completedAt = new Date();
    
    await booking.save();
    res.json({ message: 'Booking updated', booking });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/bookings/:id', auth, authorize('user'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    
    if (booking.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (booking.status === 'Completed' || booking.status === 'Confirmed') {
      return res.status(400).json({ error: 'Cannot cancel confirmed or completed bookings' });
    }
    
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking cancelled' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== SERVICE CENTER ROUTES ====================

// Default service centers data
const defaultServiceCenters = [
  {
    _id: '1',
    name: 'FixMyRide Downtown',
    address: '123 Main Street, Tech Park',
    city: 'Mumbai',
    phone: '9876543220',
    email: 'downtown@fixmyride.com',
    workingHours: '9:00 AM - 6:00 PM',
    services: ['Oil Change', 'Tire Replacement', 'Battery Change', 'General Checkup'],
    rating: 4.8
  },
  {
    _id: '2',
    name: 'FixMyRide Express',
    address: '456 Business Road, Industrial Area',
    city: 'Mumbai',
    phone: '9876543221',
    email: 'express@fixmyride.com',
    workingHours: '8:00 AM - 8:00 PM',
    services: ['Brake Service', 'Engine Repair', 'Oil Change', 'Battery Change'],
    rating: 4.6
  },
  {
    _id: '3',
    name: 'FixMyRide West',
    address: '789 West Avenue, Residential Complex',
    city: 'Mumbai',
    phone: '9876543222',
    email: 'west@fixmyride.com',
    workingHours: '10:00 AM - 7:00 PM',
    services: ['General Checkup', 'Tire Replacement', 'Brake Service'],
    rating: 4.5
  },
  {
    _id: '4',
    name: 'FixMyRide Premium',
    address: '321 Luxury Lane, CBD',
    city: 'Mumbai',
    phone: '9876543223',
    email: 'premium@fixmyride.com',
    workingHours: '9:00 AM - 9:00 PM',
    services: ['Oil Change', 'Tire Replacement', 'Battery Change', 'General Checkup', 'Brake Service', 'Engine Repair'],
    rating: 4.9
  }
];

app.get('/api/service-centers', async (req, res) => {
  try {
    // Try to fetch from database if connected
    if (dbConnected) {
      const centers = await ServiceCenter.find({ isActive: true }).select('name address city phone email workingHours services rating');
      if (centers && centers.length > 0) {
        return res.json(centers);
      }
    }
    
    // Return default service centers if database unavailable or empty
    res.json(defaultServiceCenters);
  } catch (error) {
    console.error('Service center fetch error:', error);
    // Return default data on error
    res.json(defaultServiceCenters);
  }
});

app.get('/api/service-centers/:id', async (req, res) => {
  try {
    const center = await ServiceCenter.findById(req.params.id);
    if (!center) return res.status(404).json({ error: 'Service center not found' });
    res.json(center);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/service-centers', async (req, res) => {
  try {
    const { name, address, city, phone, email, workingHours, services } = req.body;
    
    if (!name || !address || !phone || !email) {
      return res.status(400).json({ error: 'Required fields missing' });
    }
    
    const center = await ServiceCenter.create({
      name,
      address,
      city: city || 'Mumbai',
      phone,
      email,
      workingHours,
      services
    });
    
    res.status(201).json(center);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== PAYMENT ROUTES ====================

app.post('/api/payments', auth, async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod } = req.body;
    
    if (!bookingId || !amount || !paymentMethod) {
      return res.status(400).json({ error: 'All fields required' });
    }
    
    const booking = await Booking.findById(bookingId);
    if (!booking || booking.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Booking not found' });
    }
    
    const existingPayment = await Payment.findOne({ bookingId });
    if (existingPayment && existingPayment.status === 'Completed') {
      return res.status(400).json({ error: 'Payment already completed' });
    }
    
    const transactionId = `TXN${Date.now()}`;
    const payment = await Payment.create({
      bookingId,
      userId: req.userId,
      amount,
      paymentMethod,
      transactionId,
      status: 'Completed',
      paidAt: new Date()
    });
    
    // Update booking payment status
    booking.paymentStatus = 'Paid';
    await booking.save();
    
    res.status(201).json({ message: 'Payment successful', payment, transactionId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/payments', auth, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.userId }).populate('bookingId');
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ADMIN ROUTES ====================

app.get('/api/admin/dashboard', auth, authorize('admin'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalBookings = await Booking.countDocuments();
    const completedBookings = await Booking.countDocuments({ status: 'Completed' });
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'Completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    res.json({
      totalUsers,
      totalBookings,
      completedBookings,
      totalRevenue: totalRevenue[0]?.total || 0,
      pendingBookings: totalBookings - completedBookings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/users', auth, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/users/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const { name, phone, city, role, isActive } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { name, phone, city, role, isActive }, { new: true });
    res.json({ message: 'User updated', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new user (by admin)
app.post('/api/admin/create-user', auth, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, phone, city, role } = req.body;
    
    if (!name || !email || !password || !phone || !city || !role) {
      return res.status(400).json({ error: 'All fields required' });
    }
    
    if (!['user', 'staff', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'Email already exists' });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      city,
      role,
      isActive: true
    });
    
    res.status(201).json({ message: 'User created successfully', user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/all-bookings', auth, authorize('admin'), async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('userId', 'name email')
      .populate('vehicleId', 'registrationNumber modelName')
      .populate('assignedStaff', 'name email');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/assign-staff/:bookingId', auth, authorize('admin'), async (req, res) => {
  try {
    const { staffId } = req.body;
    const staff = await User.findById(staffId);
    if (!staff || staff.role !== 'staff') {
      return res.status(400).json({ error: 'Invalid staff member' });
    }
    
    const booking = await Booking.findByIdAndUpdate(req.params.bookingId, { assignedStaff: staffId }, { new: true });
    res.json({ message: 'Staff assigned', booking });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== STAFF ROUTES ====================

app.get('/api/staff/assigned-bookings', auth, authorize('staff'), async (req, res) => {
  try {
    const bookings = await Booking.find({ assignedStaff: req.userId })
      .populate('userId', 'name email phone')
      .populate('vehicleId');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ERROR HANDLING ====================

app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message,
    path: req.path,
    method: req.method
  });
});

// 404 handler - must be last
app.use((req, res) => {
  console.warn(`⚠️  Route not found: ${req.method} ${req.path}`);
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path,
    method: req.method,
    message: `${req.method} ${req.path} is not a valid endpoint`,
    availableEndpoints: 'GET /api for full list of endpoints'
  });
});

// ==================== START SERVER ====================

const startServer = async () => {
  try {
    // Connect to database
    await connectDB();
    
    
const PORT = process.env.PORT || 4000;
    app.listen(PORT, '0.0.0.0', () => {
      console.log('\n╔════════════════════════════════════════════╗');
      console.log('║  ✓ FixMyRide Server Started Successfully  ║');
      console.log('╚════════════════════════════════════════════╝\n');
      console.log(`🌐 Server URL: http://localhost:${PORT}`);
      console.log(`📱 Frontend: http://localhost:${PORT}/index.html`);
      console.log(`🔓 Swagger/API: http://localhost:${PORT}/api\n`);
      console.log('📚 Available Endpoints:');
      console.log('  • Auth: POST /api/auth/register, POST /api/auth/login');
      console.log('  • User: GET/PUT /api/user/profile');
      console.log('  • Vehicles: POST/GET /api/vehicles');
      console.log('  • Bookings: POST/GET/PUT/DELETE /api/bookings');
      console.log('  • Payments: POST/GET /api/payments');
      console.log('  • Admin: GET /api/admin/dashboard, GET /api/admin/users');
      console.log('  • Staff: GET /api/staff/assigned-bookings');
      console.log('\n💡 Press Ctrl+C to stop server\n');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
  }
};

startServer();

module.exports = app;
