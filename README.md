# 🚦 Smart Traffic Routing System

A full-stack intelligent traffic routing system that calculates optimal routes between city locations using Dijkstra's algorithm with real-time traffic simulation.

## Project Structure

```
Traffic Road/
├── traffic-backend/     # Node.js/Express REST API
├── traffic-dashboard/   # React + Vite web dashboard
└── TrafficApp/          # React Native (Expo) mobile app
```

## Tech Stack

| Layer     | Tech                              |
|-----------|-----------------------------------|
| Backend   | Node.js, Express, MongoDB, Winston |
| Dashboard | React, Vite, Tailwind CSS, Framer Motion |
| Mobile    | React Native, Expo, Axios         |
| Algorithm | Dijkstra's shortest path          |

---

## Getting Started

### 1. Backend

```bash
cd traffic-backend
npm install
# configure .env (see below)
node server.js
```

Runs on `http://localhost:5000`

**.env**
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/traffic_routing
CACHE_TTL=30
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=100
```

**API Endpoints**
```
GET  /health
GET  /api/locations
GET  /api/route?source=BTM&destination=Whitefield
GET  /api/routes/alternatives?source=BTM&destination=Whitefield&k=3
GET  /api/traffic/current
GET  /api/graph
POST /api/cache/clear
```

---

### 2. Web Dashboard

```bash
cd traffic-dashboard
npm install
npm run dev
```

Runs on `http://localhost:5173`

---

### 3. Mobile App (Expo)

```bash
cd TrafficApp
npm install
npx expo start --android   # Android emulator
npx expo start --ios       # iOS simulator
npx expo start             # Scan QR with Expo Go
```

> The app uses `http://10.0.2.2:5000/api` to reach the backend from the Android emulator (maps to localhost).

---

## How It Works

- The backend builds a weighted graph of city nodes (Bangalore locations)
- Edge weights shift dynamically based on simulated traffic conditions (Low / Medium / High)
- Dijkstra's algorithm finds the shortest path in real time
- The mobile app and web dashboard both consume the same REST API

## MongoDB

MongoDB is optional — the app runs without it. It's only used for logging route history via the `RouteLog` model.
