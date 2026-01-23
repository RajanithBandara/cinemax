# CinemaX - Premium Entertainment Platform

CinemaX is a full-stack cinema management and movie exploration platform featuring a microservices architecture, a modern web frontend, and an AI-powered recommendation system.

## 🚀 Project Overview

CinemaX provides a seamless experience for movie enthusiasts to browse films, book tickets, manage profiles, and interact with an AI chatbot for personalized recommendations. The system is designed for scalability and performance using a microservices-based backend.

## 🏗️ Architecture

The project is divided into three main components:

### 1. Frontend (`/frontend`)
- **Framework:** Next.js 14+ (App Router)
- **Styling:** Tailwind CSS
- **UI Components:** Shadcn UI (Radix UI)
- **Icons:** Lucide React
- **Features:** Responsive design, user profile management, movie browsing, and booking interface.

### 2. Backend (`/backend`)
A microservices-based ecosystem built with Node.js and Express.
- **API Gateway:** Central entry point for all frontend requests.
- **Services:**
  - `auth-service`: User authentication and authorization.
  - `movies-management-service`: CRUD operations for movie data.
  - `cinema-booking-service`: Handles ticket reservations and schedules.
  - `hall-management-service`: Manages cinema halls and seating.
  - `payment-service`: Processes transactions.
  - `review-ratings-service`: User feedback and movie ratings.
  - `analytics-service`: Data tracking and reporting.

### 3. AI Engine (`/ai_engine`)
A Python-based service providing intelligent features.
- **Framework:** Flask
- **Features:**
  - **Chatbot:** Interactive movie assistant.
  - **Recommender:** Content-based movie recommendations.
  - **Data Synchronization:** Periodically caches movie data for fast AI processing.

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- Python (3.9+)
- npm or yarn

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd coursework-group-44-1
   ```

2. **Install Root Dependencies:**
   ```bash
   npm install
   ```

3. **Install Frontend Dependencies:**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

4. **Install Backend Dependencies:**
   ```bash
   cd backend
   npm run install-all
   # Note: Individual services may require their own npm install
   cd ..
   ```

5. **Set up AI Engine:**
   ```bash
   cd ai_engine
   pip install -r requirements.txt
   cd ..
   ```

## 🏃 Running the Project

You can use the root-level scripts to start multiple services:

- **Start all core services (Frontend & Hall Service):**
  ```bash
  npm run dev
  ```

- **Start Frontend only:**
  ```bash
  npm run frontend
  ```

- **Start AI Engine:**
  ```bash
  cd ai_engine
  python app.py
  ```

## 📁 Project Structure

```text
.
├── ai_engine/          # Python Flask AI service
├── backend/            # Node.js Microservices
│   ├── api-gateway/    # Entry point
│   └── services/       # Individual microservices
├── frontend/           # Next.js Web Application
├── package.json        # Root workspace configuration
└── README.md           # Project documentation
```

## 📄 License
This project is licensed under the Group 44 License.
