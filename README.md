# FixMyRide - Vehicle Service Booking System

Complete, production-ready web application for managing vehicle service bookings for Bike & Scooty with Doorstep and Service Center options. Features User, Staff, and Admin dashboards.

## 🎯 Features

### User Dashboard
- Register and login with JWT authentication
- Add vehicles (Scooty & Bike only)
- Book service appointments with location choice (Doorstep or Service Center)
- Track booking status in real-time
- View booking history
- Make payments for services
- Update profile information

### Staff Dashboard
- View assigned service bookings
- Update booking status (Pending → Confirmed → In Progress → Completed)
- Add service notes
- Enter final service cost
- Track completed services

### Admin Dashboard
- View system statistics (total users, bookings, revenue)
- Manage users (create, edit, activate/deactivate)
- Manage all bookings
- Assign staff to bookings
- View revenue reports
- Manage staff members

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or Atlas)

## ⚡ Quick Start

### 1. Setup Project

```bash
# Extract the project files to your desired location
cd vehicle-service-booking-system

# Install all dependencies
npm run setup
```

### 2. Configure Environment

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your MongoDB connection string
# If using local MongoDB, default is already set
```

### 3. Seed Database (Optional - for test accounts)

```bash
npm run seed
```

This creates:
- **Admin**: admin@vsbs.com / admin123
- **Staff**: staff1@vsbs.com / staff123, staff2@vsbs.com / staff123
- **Users**: user1@vsbs.com / user123, user2@vsbs.com / user123

### 4. Start the Application

```bash
# Start development server with auto-reload
npm run dev

# Server runs on http://localhost:3000
```

### 5. Open in Browser

Open your browser and navigate to:
```
http://localhost:3000
```

Or open `index.html` in your browser if serving frontend separately.

## 📁 Project Structure

```
vehicle-service-booking-system/
├── server.js                 # Main Express server
├── package.json             # Project dependencies
├── .env.example             # Environment variables template
├── seedData.js              # Database seed script
│
├── index.html               # Home page
├── login.html               # Login page
├── register.html            # Registration page
├── dashboard.html           # User dashboard
├── admin-dashboard.html     # Admin dashboard
├── staff-dashboard.html     # Staff dashboard
│
├── style.css                # Styling
├── main.js                  # Common utilities
├── dashboard.js             # User dashboard logic
├── admin-dashboard.js       # Admin dashboard logic
└── staff-dashboard.js       # Staff dashboard logic
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### User Routes
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `POST /api/vehicles` - Add new vehicle
- `GET /api/vehicles` - Get user vehicles
- `GET /api/vehicles/:id` - Get specific vehicle
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get user bookings
- `GET /api/bookings/:id` - Get specific booking
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Cancel booking
- `POST /api/payments` - Process payment
- `GET /api/payments` - Get user payments

### Admin Routes
- `GET /api/admin/dashboard` - Admin statistics
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id` - Update user
- `GET /api/admin/all-bookings` - Get all bookings
- `PUT /api/admin/assign-staff/:bookingId` - Assign staff

### Staff Routes
- `GET /api/staff/assigned-bookings` - Get assigned bookings

## 👥 User Roles

### User
- Register and manage profile
- Add and manage vehicles
- Book services
- Track booking status
- Make payments

### Staff
- View assigned bookings
- Update booking status and add notes
- Track service progress

### Admin
- Full system access
- User and staff management
- Booking management
- Revenue tracking
- Staff assignment

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control (RBAC)
- Authorization middleware for protected routes
- Input validation
- CORS enabled

## 📱 Responsive Design

- Mobile-first approach
- Responsive grid layouts
- Touch-friendly buttons and forms
- Optimized for all screen sizes

## 🚀 Deployment

### For Production:

1. Set environment variables in `.env`:
   ```
   NODE_ENV=production
   MONGODB_URI=your_mongodb_atlas_connection
   JWT_SECRET=your_strong_secret_key
   PORT=5000
   ```

2. Start server:
   ```bash
   npm start
   ```

3. Deploy frontend to static hosting (Netlify, Vercel, GitHub Pages)

## ✅ Testing the System

### Test User Journey:

1. **Register**: Create a new account on register.html
2. **Add Vehicle**: Go to dashboard and add a vehicle
3. **Book Service**: Create a service booking
4. **Payment**: Make payment for booking
5. **Track Status**: Monitor booking status

### Test Admin Features:

1. Login with admin credentials
2. View dashboard statistics
3. Manage users and assign staff
4. Track all bookings

### Test Staff Features:

1. Login with staff credentials
2. View assigned bookings
3. Update booking status and notes

## 🐛 Troubleshooting

### "Cannot find module" Error
```bash
npm install
```

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MongoDB URI in .env
- For Atlas, whitelist your IP

### Port Already in Use
Change PORT in .env file or stop the process using port 5000

### CORS Issues
- Ensure frontend and backend URLs match
- Check CORS configuration in server.js

## 📝 Additional Notes

- All passwords are hashed before storage
- Sessions last 7 days (configurable in JWT)
- Bookings can only be cancelled before confirmation
- Payment status is tracked per booking
- Staff can only view their assigned bookings

## 🤝 Contributing

This is a complete project ready for deployment. Modifications can be made as needed.

## 📄 License

MIT License - Free for personal and commercial use

## 👨‍💻 Support

For issues or questions, check the code comments and API documentation above.

---

**Project Status**: ✅ Production Ready

**Last Updated**: 2024

Made with ❤️ for Vehicle Service Management
