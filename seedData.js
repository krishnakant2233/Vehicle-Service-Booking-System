// Seed data script - run this after starting the server
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to database
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vsbs', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Define models
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    phone: String,
    address: String,
    city: String,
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
const ServiceCenter = mongoose.model('ServiceCenter', serviceCenterSchema);

// Seed data
async function seedDatabase() {
    try {
        // Clear existing users (optional - comment out to preserve data)
        // await User.deleteMany({});
        
        const adminPassword = await bcrypt.hash('admin123', 10);
        const staffPassword = await bcrypt.hash('staff123', 10);
        const userPassword = await bcrypt.hash('user123', 10);
        
        // Create admin
        await User.findOneAndUpdate(
            { email: 'admin@fixmyride.com' },
            {
                name: 'Admin User',
                email: 'admin@fixmyride.com',
                password: adminPassword,
                phone: '9876543210',
                city: 'Mumbai',
                role: 'admin',
                isActive: true
            },
            { upsert: true }
        );
        
        // Create staff members
        await User.findOneAndUpdate(
            { email: 'staff1@fixmyride.com' },
            {
                name: 'John Technician',
                email: 'staff1@fixmyride.com',
                password: staffPassword,
                phone: '9876543211',
                city: 'Mumbai',
                role: 'staff',
                isActive: true
            },
            { upsert: true }
        );
        
        await User.findOneAndUpdate(
            { email: 'staff2@fixmyride.com' },
            {
                name: 'Raj Mechanic',
                email: 'staff2@fixmyride.com',
                password: staffPassword,
                phone: '9876543212',
                city: 'Mumbai',
                role: 'staff',
                isActive: true
            },
            { upsert: true }
        );
        
        // Create test users
        await User.findOneAndUpdate(
            { email: 'user1@fixmyride.com' },
            {
                name: 'Test User 1',
                email: 'user1@fixmyride.com',
                password: userPassword,
                phone: '9999999991',
                city: 'Mumbai',
                role: 'user',
                isActive: true
            },
            { upsert: true }
        );
        
        await User.findOneAndUpdate(
            { email: 'user2@fixmyride.com' },
            {
                name: 'Test User 2',
                email: 'user2@fixmyride.com',
                password: userPassword,
                phone: '9999999992',
                city: 'Bangalore',
                role: 'user',
                isActive: true
            },
            { upsert: true }
        );
        
        // Get user IDs for creating vehicles
        const user1 = await User.findOne({ email: 'user1@fixmyride.com' });
        const user2 = await User.findOne({ email: 'user2@fixmyride.com' });
        
        // Create sample vehicles for test users
        if (user1) {
            await Vehicle.findOneAndUpdate(
                { registrationNumber: 'MH02AB1234' },
                {
                    userId: user1._id,
                    vehicleType: 'Bike',
                    registrationNumber: 'MH02AB1234',
                    modelName: 'Hero MotoCorp Splendor',
                    manufacturingYear: 2022,
                    color: 'Blue',
                    status: 'Active'
                },
                { upsert: true }
            );
            
            await Vehicle.findOneAndUpdate(
                { registrationNumber: 'MH02CD5678' },
                {
                    userId: user1._id,
                    vehicleType: 'Scooty',
                    registrationNumber: 'MH02CD5678',
                    modelName: 'Honda Activa',
                    manufacturingYear: 2021,
                    color: 'White',
                    status: 'Active'
                },
                { upsert: true }
            );
        }
        
        if (user2) {
            await Vehicle.findOneAndUpdate(
                { registrationNumber: 'KA01EF9012' },
                {
                    userId: user2._id,
                    vehicleType: 'Bike',
                    registrationNumber: 'KA01EF9012',
                    modelName: 'Bajaj Pulsar',
                    manufacturingYear: 2023,
                    color: 'Red',
                    status: 'Active'
                },
                { upsert: true }
            );
        }

        // Create service centers
        await ServiceCenter.findOneAndUpdate(
            { name: 'FixMyRide Downtown' },
            {
                name: 'FixMyRide Downtown',
                address: '123 Main Street, Tech Park',
                city: 'Mumbai',
                phone: '9876543220',
                email: 'downtown@fixmyride.com',
                workingHours: '9:00 AM - 6:00 PM',
                services: ['Oil Change', 'Tire Replacement', 'Battery Change', 'General Checkup'],
                rating: 4.8,
                isActive: true
            },
            { upsert: true }
        );

        await ServiceCenter.findOneAndUpdate(
            { name: 'FixMyRide Express' },
            {
                name: 'FixMyRide Express',
                address: '456 Business Road, Industrial Area',
                city: 'Mumbai',
                phone: '9876543221',
                email: 'express@fixmyride.com',
                workingHours: '8:00 AM - 8:00 PM',
                services: ['Brake Service', 'Engine Repair', 'Oil Change', 'Battery Change'],
                rating: 4.6,
                isActive: true
            },
            { upsert: true }
        );

        await ServiceCenter.findOneAndUpdate(
            { name: 'FixMyRide West' },
            {
                name: 'FixMyRide West',
                address: '789 West Avenue, Residential Complex',
                city: 'Mumbai',
                phone: '9876543222',
                email: 'west@fixmyride.com',
                workingHours: '10:00 AM - 7:00 PM',
                services: ['General Checkup', 'Tire Replacement', 'Brake Service'],
                rating: 4.5,
                isActive: true
            },
            { upsert: true }
        );

        await ServiceCenter.findOneAndUpdate(
            { name: 'FixMyRide Premium' },
            {
                name: 'FixMyRide Premium',
                address: '321 Luxury Lane, CBD',
                city: 'Mumbai',
                phone: '9876543223',
                email: 'premium@fixmyride.com',
                workingHours: '9:00 AM - 9:00 PM',
                services: ['Oil Change', 'Tire Replacement', 'Battery Change', 'General Checkup', 'Brake Service', 'Engine Repair'],
                rating: 4.9,
                isActive: true
            },
            { upsert: true }
        );
        
        console.log('✓ Database seeded successfully!');
        console.log('\nTest Accounts:');
        console.log('Admin:   admin@fixmyride.com / admin123');
        console.log('Staff1:  staff1@fixmyride.com / staff123');
        console.log('Staff2:  staff2@fixmyride.com / staff123');
        console.log('User1:   user1@fixmyride.com / user123');
        console.log('User2:   user2@fixmyride.com / user123');
        
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();
