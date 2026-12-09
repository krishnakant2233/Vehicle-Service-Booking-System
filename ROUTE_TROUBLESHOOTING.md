# FixMyRide Route Troubleshooting Guide

## Common "Route not found" Errors

### 1. **Server Not Running**
- **Symptom**: Cannot connect to server, all API calls fail
- **Fix**: Start the server with `node server.js`
- **Verify**: Visit http://localhost:4000/health

### 2. **Wrong Port**
- **Symptom**: Connection timeout errors
- **Current Port**: 4000
- **Frontend expects**: http://localhost:4000/api

### 3. **Authentication Issues**
- **Symptom**: 401 errors on protected routes (not 404)
- **Protected routes**: /vehicles, /bookings, /payments, /user/profile, etc.
- **Fix**: Make sure user is logged in and has valid token

### 4. **Endpoint Typos**
- **Symptom**: 404 on specific route
- **Check**: Browser console shows `[API Request]` with exact URL
- **Verify**: Match endpoint with list below

## All Available Routes

### PUBLIC ROUTES (No Auth Required)
```
GET   /health                    - Server health check
GET   /                         - Homepage
GET   /api                      - API information
POST  /api/auth/register        - Register new user
POST  /api/auth/login           - Login user
GET   /api/service-centers      - Get service centers
GET   /api/service-centers/:id  - Get specific service center
POST  /api/service-centers      - Create service center
```

### USER ROUTES (Requires Auth Token)
```
GET   /api/user/profile         - Get user profile
PUT   /api/user/profile         - Update user profile
POST  /api/vehicles             - Create vehicle
GET   /api/vehicles             - Get user vehicles
GET   /api/vehicles/:id         - Get specific vehicle
POST  /api/bookings             - Create booking
GET   /api/bookings             - Get user bookings
GET   /api/bookings/:id         - Get specific booking
PUT   /api/bookings/:id         - Update booking
DELETE /api/bookings/:id        - Delete booking
POST  /api/payments             - Create payment
GET   /api/payments             - Get user payments
```

### STAFF ROUTES (Requires Staff Auth)
```
GET   /api/staff/assigned-bookings  - Get assigned bookings
```

### ADMIN ROUTES (Requires Admin Auth)
```
GET   /api/admin/dashboard          - Get dashboard stats
GET   /api/admin/users              - Get all users
PUT   /api/admin/users/:id          - Update user
POST  /api/admin/create-user        - Create user
GET   /api/admin/all-bookings       - Get all bookings
PUT   /api/admin/assign-staff/:bookingId  - Assign staff
```

## How to Debug "Route not found" Error

### Step 1: Open Developer Tools
- Press F12 in browser
- Go to "Console" tab

### Step 2: Check for API Request Logs
- Look for messages like `[API Request] GET http://localhost:4000/api/...`
- This shows exactly which endpoint is being called

### Step 3: Check Server Output
- Look at terminal running `node server.js`
- Should see `⚠️ Route not found: METHOD /path` if route doesn't exist

### Step 4: Use Diagnostic Tool
- Visit http://localhost:4000/diagnostic.html
- Click buttons to test each route
- Green = route exists
- Red = route doesn't exist

## Quick Verification Checklist

- [ ] Server is running: `node server.js`
- [ ] Server shows: "✓ FixMyRide Server Started Successfully"
- [ ] Can access: http://localhost:4000/health
- [ ] Can access: http://localhost:4000/api
- [ ] Can access: http://localhost:4000/diagnostic.html
- [ ] Browser console shows `[API Request]` logs
- [ ] No typos in endpoint names

## If Still Getting "Route not found"

1. **Check which endpoint is failing** (from browser console)
2. **Verify endpoint exists** in the list above
3. **Check for typos** - endpoints are case-sensitive
4. **Verify server is running** - check terminal output
5. **Clear browser cache** - Ctrl+Shift+Delete
6. **Restart server** - Stop with Ctrl+C, run `node server.js` again
7. **Check MongoDB** - If using database, ensure it's running
8. **Test with diagnostic tool** - http://localhost:4000/diagnostic.html

## Common Endpoint Issues

### ✓ Correct Format
- GET `/api/vehicles` - ✓ Works
- POST `/api/bookings` - ✓ Works

### ✗ Wrong Format (Will get 404)
- GET `/vehicles` - ✗ Missing `/api` prefix
- GET `/api/Vehicles` - ✗ Wrong capitalization
- GET `/api/booking` - ✗ Should be `bookings` (plural)

## Contact Support

If still having issues:
1. Run diagnostic tool
2. Check server console logs
3. Check browser console logs
4. Verify server is running on port 4000
5. Restart both browser and server
