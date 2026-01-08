# Comprehensive Postman Testing Guide
## Cinema Booking and Seat Reservation System

Base URL: `http://localhost:3000`

---

## SETUP INSTRUCTIONS

1. Open Postman
2. Create a new Collection named "Cinema Booking System"
3. Set Collection variable:
   - Variable: `baseUrl`
   - Value: `http://localhost:3000`
4. Use `{{baseUrl}}` in all requests

---

## COMPLETE BOOKING FLOW TEST SEQUENCE

### Step 1: Health Check
**GET** `{{baseUrl}}/health`

**Expected Response:**
```json
{
  "success": true,
  "message": "Cinema Booking Service is running",
  "timestamp": "2024-12-27T10:30:00.000Z"
}
```

---

### Step 2: Create a Show

**POST** `{{baseUrl}}/api/shows`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "movieId": "MOV001",
  "movieTitle": "Inception",
  "showDate": "2024-12-28",
  "showTime": "18:00",
  "screenNumber": 1,
  "format": "IMAX",
  "language": "English",
  "pricing": {
    "standard": 250,
    "premium": 400,
    "vip": 600
  },
  "seatLayout": {
    "totalRows": 10,
    "totalColumns": 12
  }
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Show created successfully with seats generated",
  "data": {
    "_id": "676e8a1b2c3d4e5f6a7b8c9d",
    "movieId": "MOV001",
    "movieTitle": "Inception",
    "showDate": "2024-12-28T00:00:00.000Z",
    "showTime": "18:00",
    "screenNumber": 1,
    "format": "IMAX",
    "language": "English",
    "pricing": {
      "standard": 250,
      "premium": 400,
      "vip": 600
    },
    "seatLayout": {
      "totalRows": 10,
      "totalColumns": 12
    },
    "status": "scheduled",
    "isActive": true,
    "createdAt": "2024-12-27T10:30:00.000Z",
    "updatedAt": "2024-12-27T10:30:00.000Z"
  }
}
```

**NOTE:** Save the `_id` from response as `showId` for next steps.

---

### Step 3: Get Available Shows

**GET** `{{baseUrl}}/api/shows?movieId=MOV001&showDate=2024-12-28`

**Query Parameters:**
- `movieId`: MOV001
- `showDate`: 2024-12-28
- `format`: IMAX (optional)
- `language`: English (optional)

**Expected Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "676e8a1b2c3d4e5f6a7b8c9d",
      "movieTitle": "Inception",
      "showDate": "2024-12-28T00:00:00.000Z",
      "showTime": "18:00",
      "screenNumber": 1,
      "format": "IMAX",
      "pricing": {
        "standard": 250,
        "premium": 400,
        "vip": 600
      }
    }
  ]
}
```

---

### Step 4: Get Available Seats

**GET** `{{baseUrl}}/api/seats/676e8a1b2c3d4e5f6a7b8c9d/available`

Replace `676e8a1b2c3d4e5f6a7b8c9d` with your actual showId.

**Expected Response:**
```json
{
  "success": true,
  "count": 120,
  "data": [
    {
      "_id": "676e8a1b2c3d4e5f6a7b8c9e",
      "showId": "676e8a1b2c3d4e5f6a7b8c9d",
      "seatNumber": "A1",
      "row": "A",
      "column": 1,
      "type": "vip",
      "status": "available",
      "isActive": true
    },
    {
      "_id": "676e8a1b2c3d4e5f6a7b8c9f",
      "seatNumber": "A2",
      "row": "A",
      "column": 2,
      "type": "vip",
      "status": "available"
    }
    // ... more seats
  ]
}
```

---

### Step 5: Get Pricing for Selected Seats

**POST** `{{baseUrl}}/api/seats/676e8a1b2c3d4e5f6a7b8c9d/pricing`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "seatNumbers": ["A1", "A2", "C5", "C6"]
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "seats": [
      {
        "seatNumber": "A1",
        "type": "vip",
        "price": 600,
        "status": "available"
      },
      {
        "seatNumber": "A2",
        "type": "vip",
        "price": 600,
        "status": "available"
      },
      {
        "seatNumber": "C5",
        "type": "premium",
        "price": 400,
        "status": "available"
      },
      {
        "seatNumber": "C6",
        "type": "premium",
        "price": 400,
        "status": "available"
      }
    ],
    "totalAmount": 2000
  }
}
```

---

### Step 6: Reserve Seats (10-Minute Hold)

**POST** `{{baseUrl}}/api/seats/676e8a1b2c3d4e5f6a7b8c9d/reserve`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "seatNumbers": ["A1", "A2", "C5", "C6"],
  "userId": "USER123"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Seats reserved until 12/27/2024, 10:45:00 AM",
  "data": {
    "reservedSeats": [
      {
        "_id": "676e8a1b2c3d4e5f6a7b8c9e",
        "seatNumber": "A1",
        "status": "reserved",
        "reservedUntil": "2024-12-27T10:45:00.000Z",
        "reservedBy": "USER123"
      }
      // ... other reserved seats
    ],
    "reservedUntil": "2024-12-27T10:45:00.000Z"
  }
}
```

**IMPORTANT:** Complete booking within 10 minutes or seats will auto-release!

---

### Step 7: Create Booking (Confirm Payment)

**POST** `{{baseUrl}}/api/bookings`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "showId": "676e8a1b2c3d4e5f6a7b8c9d",
  "userId": "USER123",
  "seatNumbers": ["A1", "A2", "C5", "C6"],
  "userDetails": {
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "+94771234567"
  },
  "paymentDetails": {
    "method": "credit_card",
    "transactionId": "TXN20241227001"
  }
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "_id": "676e8a1b2c3d4e5f6a7b8ca0",
    "bookingNumber": "BK20241227001",
    "userId": "USER123",
    "userName": "John Doe",
    "userEmail": "john.doe@example.com",
    "userPhone": "+94771234567",
    "showId": "676e8a1b2c3d4e5f6a7b8c9d",
    "showDetails": {
      "movieTitle": "Inception",
      "showDate": "2024-12-28T00:00:00.000Z",
      "showTime": "18:00",
      "screenNumber": 1,
      "format": "IMAX",
      "language": "English"
    },
    "selectedSeats": [
      {
        "seatNumber": "A1",
        "type": "vip",
        "price": 600
      },
      {
        "seatNumber": "A2",
        "type": "vip",
        "price": 600
      },
      {
        "seatNumber": "C5",
        "type": "premium",
        "price": 400
      },
      {
        "seatNumber": "C6",
        "type": "premium",
        "price": 400
      }
    ],
    "totalAmount": 2000,
    "bookingDate": "2024-12-27T10:35:00.000Z",
    "payment": {
      "method": "credit_card",
      "transactionId": "TXN20241227001",
      "status": "completed",
      "paidAt": "2024-12-27T10:35:00.000Z"
    },
    "bookingStatus": "confirmed",
    "isActive": true,
    "createdAt": "2024-12-27T10:35:00.000Z"
  }
}
```

**NOTE:** Save `bookingNumber` for future reference.

---

### Step 8: Get Booking by Booking Number

**GET** `{{baseUrl}}/api/bookings/number/BK20241227001`

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "bookingNumber": "BK20241227001",
    "userName": "John Doe",
    "userEmail": "john.doe@example.com",
    "showDetails": {
      "movieTitle": "Inception",
      "showDate": "2024-12-28T00:00:00.000Z",
      "showTime": "18:00",
      "screenNumber": 1
    },
    "selectedSeats": [...],
    "totalAmount": 2000,
    "bookingStatus": "confirmed"
  }
}
```

---

## ADDITIONAL TEST SCENARIOS

### Scenario 1: Check Seat Availability After Booking

**GET** `{{baseUrl}}/api/seats/676e8a1b2c3d4e5f6a7b8c9d/available`

Verify that booked seats (A1, A2, C5, C6) show `status: "booked"`.

---

### Scenario 2: Get User Booking History

**GET** `{{baseUrl}}/api/bookings/user/USER123`

**Query Parameters (Optional):**
- `status`: confirmed/cancelled/refunded
- `fromDate`: 2024-12-01
- `toDate`: 2024-12-31

**Expected Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "bookingNumber": "BK20241227001",
      "showDetails": {...},
      "totalAmount": 2000,
      "bookingDate": "2024-12-27T10:35:00.000Z"
    }
  ]
}
```

---

### Scenario 3: Get Show Occupancy

**GET** `{{baseUrl}}/api/shows/676e8a1b2c3d4e5f6a7b8c9d/occupancy`

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "show": {...},
    "occupancy": {
      "totalSeats": 120,
      "availableSeats": 116,
      "bookedSeats": 4,
      "reservedSeats": 0,
      "blockedSeats": 0,
      "occupancyPercentage": "3.33"
    }
  }
}
```

---

### Scenario 4: Cancel Booking

**POST** `{{baseUrl}}/api/bookings/BK20241227001/cancel`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "cancellationReason": "Changed plans"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "bookingNumber": "BK20241227001",
    "bookingStatus": "cancelled",
    "cancellationReason": "Changed plans",
    "cancelledAt": "2024-12-27T11:00:00.000Z"
  }
}
```

**Note:** Seats are automatically released after cancellation.

---

### Scenario 5: Block Seats (Maintenance)

**POST** `{{baseUrl}}/api/seats/676e8a1b2c3d4e5f6a7b8c9d/block`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "seatNumbers": ["E1", "E2", "E3"]
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Seats blocked successfully",
  "data": {
    "modifiedCount": 3
  }
}
```

---

### Scenario 6: Unblock Seats

**POST** `{{baseUrl}}/api/seats/676e8a1b2c3d4e5f6a7b8c9d/unblock`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "seatNumbers": ["E1", "E2", "E3"]
}
```

---

### Scenario 7: Release Expired Reservations

**POST** `{{baseUrl}}/api/seats/676e8a1b2c3d4e5f6a7b8c9d/release-expired`

**Expected Response:**
```json
{
  "success": true,
  "message": "Expired reservations released",
  "data": {
    "modifiedCount": 2
  }
}
```

---

### Scenario 8: Get Bookings by Show

**GET** `{{baseUrl}}/api/bookings/show/676e8a1b2c3d4e5f6a7b8c9d`

**Expected Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [...]
}
```

---

### Scenario 9: Get Booking Statistics

**GET** `{{baseUrl}}/api/bookings/show/676e8a1b2c3d4e5f6a7b8c9d/stats`

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "totalBookings": 3,
    "totalSeatsBooked": 10,
    "seatTypeDistribution": {
      "standard": 4,
      "premium": 4,
      "vip": 2
    },
    "totalRevenue": 4200
  }
}
```

---

### Scenario 10: Calculate Revenue

**GET** `{{baseUrl}}/api/bookings/revenue`

**Query Parameters (Optional):**
- `showId`: 676e8a1b2c3d4e5f6a7b8c9d
- `movieTitle`: Inception
- `fromDate`: 2024-12-01
- `toDate`: 2024-12-31

**Example:** `{{baseUrl}}/api/bookings/revenue?movieTitle=Inception&fromDate=2024-12-01&toDate=2024-12-31`

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "totalRevenue": 15000,
    "totalBookings": 8,
    "totalSeats": 30,
    "averageBookingValue": "1875.00",
    "bookings": [...]
  }
}
```

---

### Scenario 11: Update Show Status

**PATCH** `{{baseUrl}}/api/shows/676e8a1b2c3d4e5f6a7b8c9d/status`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "ongoing"
}
```

**Valid Status Values:** scheduled, ongoing, completed, cancelled

---

### Scenario 12: Create Multiple Shows

**POST** `{{baseUrl}}/api/shows` (Multiple times)

**Show 2:**
```json
{
  "movieId": "MOV002",
  "movieTitle": "Interstellar",
  "showDate": "2024-12-28",
  "showTime": "21:00",
  "screenNumber": 2,
  "format": "IMAX",
  "language": "English",
  "pricing": {
    "standard": 300,
    "premium": 450,
    "vip": 650
  },
  "seatLayout": {
    "totalRows": 8,
    "totalColumns": 10
  }
}
```

**Show 3:**
```json
{
  "movieId": "MOV001",
  "movieTitle": "Inception",
  "showDate": "2024-12-29",
  "showTime": "15:00",
  "screenNumber": 1,
  "format": "2D",
  "language": "English",
  "pricing": {
    "standard": 200,
    "premium": 350,
    "vip": 550
  },
  "seatLayout": {
    "totalRows": 10,
    "totalColumns": 12
  }
}
```

---

## ERROR SCENARIOS TO TEST

### Test 1: Reserve Already Booked Seats
Try to reserve seats that are already booked.

**Expected:** Error message indicating seats are not available.

### Test 2: Create Booking with Expired Reservation
Wait 10 minutes after reserving seats, then try to book.

**Expected:** Error about expired reservation.

### Test 3: Invalid Show ID
Use a non-existent show ID.

**Expected:** 404 or error message.

### Test 4: Invalid Seat Numbers
Try to reserve seats that don't exist.

**Expected:** Error message about seat not found.

### Test 5: Cancel Already Cancelled Booking
Try to cancel a booking twice.

**Expected:** Error message.

### Test 6: Book Without Reservation
Try to create a booking without reserving seats first.

**Expected:** Error about seats not being reserved.

---

## POSTMAN COLLECTION VARIABLES

Set these as Collection variables:

| Variable | Value | Description |
|----------|-------|-------------|
| baseUrl | http://localhost:3000 | API base URL |
| showId | (from response) | Current show ID |
| userId | USER123 | Test user ID |
| bookingNumber | (from response) | Current booking number |

---

## TESTING TIPS

1. **Sequential Testing**: Follow the complete booking flow in order
2. **Save IDs**: Always save showId and bookingNumber from responses
3. **Time Management**: Complete booking within 10 minutes of reservation
4. **Cleanup**: Cancel bookings after testing to free up seats
5. **Multiple Users**: Test with different userId values for concurrent bookings
6. **Edge Cases**: Test boundary conditions and error scenarios

---

## AUTOMATION SCRIPTS (Postman Tests Tab)

### Save showId automatically:
```javascript
pm.test("Save showId", function () {
    var jsonData = pm.response.json();
    pm.collectionVariables.set("showId", jsonData.data._id);
});
```

### Save bookingNumber automatically:
```javascript
pm.test("Save bookingNumber", function () {
    var jsonData = pm.response.json();
    pm.collectionVariables.set("bookingNumber", jsonData.data.bookingNumber);
});
```

### Verify success response:
```javascript
pm.test("Status code is 200 or 201", function () {
    pm.expect(pm.response.code).to.be.oneOf([200, 201]);
});

pm.test("Response has success true", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(true);
});
```

---

## CONCLUSION

This guide covers all endpoints and provides a complete testing workflow for the Cinema Booking System. Follow the steps in order for the best testing experience, and use the error scenarios to validate proper error handling.