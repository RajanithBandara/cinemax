# Cinema Booking and Seat Reservation Microservice

 cinema booking system built with Express.js and MongoDB, featuring automatic seat reservation, embedded documents following MongoDB best practices, and comprehensive booking flow management.

## Features

- ✅ Complete show management with automatic seat generation
- ✅ Smart seat reservation with 10-minute hold mechanism
- ✅ Automatic expiration and release of reserved seats
- ✅ Embedded documents for optimal MongoDB performance
- ✅ Complete booking flow with payment integration
- ✅ Revenue calculation and booking statistics
- ✅ Seat blocking for maintenance
- ✅ Docker Compose setup with Mongo Express UI
- ✅ Request validation with express-validator
- ✅ Production-level architecture

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Validation**: express-validator
- **Containerization**: Docker, Docker Compose
- **Database UI**: Mongo Express

## Project Structure

```
cinema-booking-service/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── showController.js
│   │   ├── seatController.js
│   │   └── bookingController.js
│   ├── models/
│   │   ├── Show.js
│   │   ├── Seat.js
│   │   └── Booking.js
│   ├── routes/
│   │   ├── showRoutes.js
│   │   ├── seatRoutes.js
│   │   └── bookingRoutes.js
│   ├── services/
│   │   ├── showService.js
│   │   ├── seatService.js
│   │   └── bookingService.js
│   ├── middlewares/
│   │   └── validators.js
│   ├── app.js
│   └── server.js
├── .env
├── .gitignore
├── docker-compose.yml
├── package.json
└── README.md
```

## Installation & Setup (Windows 11)

### Prerequisites
- Node.js (v16 or higher)
- Docker Desktop for Windows
- Git (optional)

### Step 1: Create Project Directory
```cmd
mkdir cinema-booking-service
cd cinema-booking-service
```

### Step 2: Initialize Node.js Project
```cmd
npm init -y
```

### Step 3: Install Dependencies
```cmd
npm install express mongoose dotenv cors express-validator
npm install -D nodemon
```

### Step 4: Create Folder Structure
```cmd
mkdir src
cd src
mkdir config controllers models routes services middlewares
cd ..
```

### Step 5: Start MongoDB with Docker
```cmd
docker-compose up -d
```

### Step 6: Start the Application
```cmd
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/cinema_booking_db
MONGODB_USER=admin
MONGODB_PASSWORD=admin123
SEAT_HOLD_DURATION_MINUTES=10
BOOKING_PREFIX=BK
```

## Docker Commands

```cmd
# Start containers
docker-compose up -d

# Stop containers
docker-compose down

# View logs
docker-compose logs -f

# Restart containers
docker-compose restart
```

## Database Access

**Mongo Express UI**: http://localhost:8081
- Username: `admin`
- Password: `admin123`

## API Endpoints

### Shows
- `POST /api/shows` - Create a new show
- `GET /api/shows` - Get available shows (with filters)
- `GET /api/shows/:id` - Get show by ID
- `PATCH /api/shows/:id/status` - Update show status
- `GET /api/shows/:id/occupancy` - Get show occupancy
- `DELETE /api/shows/:id` - Cancel show

### Seats
- `GET /api/seats/:showId/available` - Get available seats
- `POST /api/seats/:showId/reserve` - Reserve seats (10-min hold)
- `POST /api/seats/:showId/pricing` - Get seats with pricing
- `POST /api/seats/:showId/release-expired` - Release expired reservations
- `POST /api/seats/:showId/block` - Block seats
- `POST /api/seats/:showId/unblock` - Unblock seats

### Bookings
- `POST /api/bookings` - Create a booking
- `GET /api/bookings/number/:bookingNumber` - Get booking by number
- `GET /api/bookings/user/:userId` - Get user booking history
- `POST /api/bookings/:bookingNumber/cancel` - Cancel booking
- `GET /api/bookings/show/:showId` - Get bookings by show
- `GET /api/bookings/show/:showId/stats` - Get booking statistics
- `GET /api/bookings/revenue` - Calculate revenue

## Complete Booking Flow

1. **User selects a show** → `GET /api/shows`
2. **Check available seats** → `GET /api/seats/:showId/available`
3. **Reserve selected seats** → `POST /api/seats/:showId/reserve` (10-min hold)
4. **Get pricing for seats** → `POST /api/seats/:showId/pricing`
5. **Complete payment & confirm booking** → `POST /api/bookings`
6. **Receive booking confirmation** → Booking number generated
7. **(Optional) Cancel booking** → `POST /api/bookings/:bookingNumber/cancel`

## Data Models

### Show Collection
- Movie and show details
- Seat layout configuration
- Pricing for different seat types
- Show status tracking

### Seat Collection
- Individual seat tracking per show
- Reservation mechanism with timestamps
- Seat type and status management
- Auto-expiry handling

### Booking Collection (Embedded Documents)
- User information
- Embedded show details
- Embedded seat details with pricing
- Embedded payment information
- Booking status tracking

## Key Features Explained

### Automatic Seat Generation
When a show is created, seats are automatically generated based on the layout configuration with proper seat types (VIP, Premium, Standard).

### 10-Minute Reservation Hold
Reserved seats are held for 10 minutes. If payment is not completed within this time, seats are automatically released back to available status.

### Embedded Documents
Following MongoDB best practices, show details, seat details, and payment information are embedded in the booking document for optimal query performance.

### Revenue Calculation
Calculate revenue by show, date range, or movie with detailed statistics including total bookings, seats sold, and average booking value.

## Testing

See the comprehensive Postman Testing Guide included in the repository for detailed API testing instructions with example requests and responses.

## Production Considerations

- Implement authentication and authorization
- Add rate limiting
- Implement proper logging (Winston, Morgan)
- Add monitoring (PM2, New Relic)
- Implement caching (Redis)
- Add API documentation (Swagger)
- Set up CI/CD pipeline
- Implement proper error tracking (Sentry)
- Add load balancing for scalability
- Implement database backups

## License

MIT

## Author

Binath Banula