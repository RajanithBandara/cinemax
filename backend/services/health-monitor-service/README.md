# Health Monitor Service

A dedicated service to monitor the health and availability of all CinemaX microservices.

## Features

- ✅ Real-time health checks for all services
- 📊 Aggregated health status dashboard
- 🔄 Periodic automated health monitoring
- ⚡ Fast response times
- 🎯 Individual service monitoring
- 💾 Cached results for quick access

## Installation

```bash
cd backend/services/health-monitor-service
npm install
```

## Configuration

Edit `src/config/services.config.js` to configure:
- Service endpoints to monitor
- Check intervals
- Timeout settings

## Usage

### Start the service

```bash
npm start
```

### Development mode (with auto-reload)

```bash
npm run dev
```

The service will run on `http://localhost:3007` by default.

## API Endpoints

### 1. Service Self-Health Check
```
GET /api/monitor/health
```

Check if the health monitor service itself is running.

**Response:**
```json
{
  "status": "healthy",
  "service": "Health Monitor Service",
  "timestamp": "2025-12-20T10:30:00.000Z",
  "uptime": 123.456,
  "memory": {...}
}
```

### 2. Check All Services
```
GET /api/monitor/services
```

Get real-time health status of all monitored services.

**Response:**
```json
{
  "overall": {
    "status": "healthy",
    "totalServices": 7,
    "healthy": 6,
    "unhealthy": 0,
    "down": 1,
    "timeout": 0,
    "timestamp": "2025-12-20T10:30:00.000Z"
  },
  "services": [
    {
      "name": "API Gateway",
      "url": "http://localhost:3000/health",
      "status": "healthy",
      "statusCode": 200,
      "responseTime": "45ms",
      "timestamp": "2025-12-20T10:30:00.000Z",
      "message": "Service is running"
    }
  ]
}
```

### 3. Get Cached Results
```
GET /api/monitor/services/cache
```

Get the last health check results (faster, but may be outdated).

### 4. Check Specific Service
```
GET /api/monitor/services/:serviceName
```

Check health of a specific service.

**Example:**
```
GET /api/monitor/services/api-gateway
```

## Service Status Types

- **healthy** - Service is responding correctly (200-299 status codes)
- **unhealthy** - Service responded but with error status (400+ status codes)
- **down** - Service is not reachable (connection errors)
- **timeout** - Service didn't respond within timeout period

## Overall Status Types

- **healthy** - All services are healthy
- **degraded** - Some services have issues but system is operational
- **critical** - All or most services are down

## Background Monitoring

The service automatically performs health checks every 30 seconds (configurable) and logs results to the console.

## Ports Configuration

Default service ports:
- API Gateway: 3000
- Auth Service: 3001
- Movie Service: 3002
- Cinema Hall Service: 3003
- Payment Service: 3004
- Review & Loyalty Service: 3005
- Analytics Service: 3006
- Health Monitor: 3007

## Example Usage

### Using curl
```bash
# Check all services
curl http://localhost:3007/api/monitor/services

# Check specific service
curl http://localhost:3007/api/monitor/services/auth-service

# Get cached results
curl http://localhost:3007/api/monitor/services/cache
```

### Using browser
Simply navigate to:
- http://localhost:3007/ - Service info
- http://localhost:3007/api/monitor/services - All services health

## Environment Variables

Create a `.env` file:
```
PORT=3007
NODE_ENV=development
```

## Dependencies

- express: Web framework
- nodemon: Development auto-reload (dev dependency)

## License

ISC

