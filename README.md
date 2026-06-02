<div align="center">
  <h1>🍿 CinemaX</h1>
  <p><strong>Premium Entertainment Platform & Cinema Management System</strong></p>

  [![Next.js](https://img.shields.io/badge/Next.js-14+-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=nodedotjs)](https://nodejs.org/)
  [![Python](https://img.shields.io/badge/Python-3.9+-blue?style=for-the-badge&logo=python)](https://www.python.org/)
  [![Flask](https://img.shields.io/badge/Flask-AI_Engine-lightgrey?style=for-the-badge&logo=flask)](https://flask.palletsprojects.com/)
  [![License](https://img.shields.io/badge/License-Group_44-yellow?style=for-the-badge)](LICENSE)
</div>

<br />

> CinemaX is a full-stack cinema management and movie exploration platform featuring a microservices architecture, a modern web frontend, and an AI-powered recommendation system.

## 📋 Table of Contents
- [🚀 Project Overview](#-project-overview)
- [🏗️ Architecture](#️-architecture)
  - [1. Frontend (`/frontend`)](#1-frontend-frontend)
  - [2. Backend (`/backend`)](#2-backend-backend)
  - [3. AI Engine (`/ai_engine`)](#3-ai-engine-ai_engine)
- [🛠️ Getting Started](#️-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
- [🏃 Running the Project](#-running-the-project)
- [📁 Project Structure](#-project-structure)
- [👥 Contributors](#-contributors)
- [📄 License](#-license)

---

## 🚀 Project Overview

CinemaX provides a seamless experience for movie enthusiasts to browse films, book tickets, manage profiles, and interact with an AI chatbot for personalized recommendations. The system is designed for **scalability** and **performance** using a robust microservices-based backend ecosystem.

## 🏗️ Architecture

The project is divided into three main components, each housed in its own directory:

### 1. Frontend (`/frontend`)
The user-facing web application.
- **Framework:** Next.js 14+ (App Router)
- **Styling:** Tailwind CSS
- **UI Components:** Shadcn UI (Radix UI)
- **Icons:** Lucide React
- **Core Features:** Responsive design, intuitive user profile management, movie browsing, and a seamless booking interface.

### 2. Backend (`/backend`)
A scalable microservices-based ecosystem built with Node.js and Express.
- **API Gateway:** Central entry point for all frontend requests, handling routing and basic middleware.
- **Microservices:**
  - 🔐 `auth-service`: User authentication, authorization, and session management.
  - 🎬 `movies-management-service`: CRUD operations and metadata for movie data.
  - 🎟️ `cinema-booking-service`: Handles ticket reservations, payments, and schedules.
  - 🏢 `hall-management-service`: Manages cinema halls, seating layouts, and capacities.
  - 💳 `payment-service`: Processes transactions securely.
  - ⭐ `review-ratings-service`: Collects user feedback, reviews, and movie ratings.
  - 📊 `analytics-service`: Data tracking, business intelligence, and reporting.

### 3. AI Engine (`/ai_engine`)
A Python-based service providing intelligent features and enhanced user experiences.
- **Framework:** Flask
- **Core Features:**
  - 🤖 **Chatbot:** Interactive movie assistant to answer queries.
  - 🎯 **Recommender:** Content-based and collaborative movie recommendations.
  - 🔄 **Data Synchronization:** Periodically caches movie data for fast AI processing and offline readiness.

---

## 🛠️ Getting Started

Follow these instructions to set up the project locally for development and testing.

### Prerequisites
Make sure you have the following installed on your machine:
- **Node.js** (v18 or higher)
- **Python** (v3.9 or higher)
- **npm** or **yarn**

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
   # Note: Individual microservices may require their own dependency installation depending on your setup.
   cd ..
   ```

5. **Set up the AI Engine:**
   ```bash
   cd ai_engine
   pip install -r requirements.txt
   cd ..
   ```

---

## 🏃 Running the Project

You can use the root-level npm scripts to easily start multiple services concurrently.

- **Start all core services (Frontend & Hall Service):**
  ```bash
  npm run dev
  ```

- **Start Frontend only:**
  ```bash
  npm run frontend
  ```

- **Start the AI Engine:**
  ```bash
  cd ai_engine
  python app.py
  ```

---

## 📁 Project Structure

```text
.
├── ai_engine/          # 🐍 Python Flask AI service (Chatbot & Recommender)
├── backend/            # 🟢 Node.js Microservices ecosystem
│   ├── api-gateway/    # 🚪 Central API entry point
│   └── services/       # 🧩 Individual microservices
├── frontend/           # ⚛️ Next.js Web Application
├── package.json        # 📦 Root workspace configuration and scripts
└── README.md           # 📖 Project documentation
```

---

## 👥 Contributors
Developed by **Group 44**.

## 📄 License
This project is licensed under the **Group 44 License**.
