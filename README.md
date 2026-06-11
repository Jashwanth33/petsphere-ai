<div align="center">

# 🐾 PetSphere

### AI-Powered Pet Ecosystem Platform

A comprehensive full-stack platform integrating AI-driven pet health analysis, intelligent breeding compatibility, real-time marketplace, and community features — built for modern pet owners, breeders, and veterinarians.

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![React Native](https://img.shields.io/badge/React_Native-Expo-000000?style=flat-square&logo=react&logoColor=white)](https://expo.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)
- [Demo Accounts](#demo-accounts)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

PetSphere is a monorepo-based full-stack application that unifies pet care, commerce, and community into a single intelligent platform. It leverages AI/ML capabilities for health diagnostics, food recognition, breeding analysis, and personalized recommendations.

### Why PetSphere?

| Problem | Solution |
|---------|----------|
| Scattered pet health info | AI Health Assistant with symptom analysis |
| Unreliable pet marketplaces | Verified breeder profiles + escrow payments |
| Poor breeding decisions | AI compatibility + inbreeding detection |
| Limited vet access | Real-time consultation booking |

---

## ✨ Key Features

### 🤖 AI-Powered Tools
- **Health Assistant** — Symptom-based diagnosis with confidence scoring
- **Symptom Checker** — Multi-symptom analysis with severity assessment
- **Food Recognition** — Identify toxic/unsafe foods for pets
- **Diet Analyzer** — Nutritional breakdown and dietary recommendations
- **Clothing Preview** — AI-driven size prediction for pet apparel

### 🛒 Marketplace & Commerce
- Pet buying/selling with advanced filters
- Verified breeder marketplace
- Pet food & accessories shop
- Escrow-based secure payments
- Favorites and wishlist system

### 🧬 Breeding Management
- Family tree visualization (4 generations)
- AI breeding compatibility scoring
- Inbreeding risk detection
- Pedigree certificate generation
- Health record tracking

### 🩺 Veterinary Services
- Vet directory with ratings
- Consultation booking system
- Health record management
- Vaccination tracking

### 👥 Community
- Social feed with posts and likes
- User profiles with pet portfolios
- Real-time notifications via Socket.io

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Client Layer                      │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │ Web App  │  │Mobile App│  │   Admin Dashboard  │  │
│  │ React+V  │  │ Expo/RN  │  │       (WIP)        │  │
│  └────┬─────┘  └────┬─────┘  └────────┬──────────┘  │
│       └──────────────┼─────────────────┘             │
│                      ▼                               │
│              REST API + WebSocket                    │
│                      ▼                               │
│  ┌──────────────────────────────────────────────┐    │
│  │              Backend (Express)                │    │
│  │  ┌─────────┐ ┌──────────┐ ┌───────────────┐  │    │
│  │  │Auth/MW  │ │Controllers│ │  AI Services  │  │    │
│  │  └─────────┘ └──────────┘ └───────────────┘  │    │
│  └──────────────────────┬───────────────────────┘    │
│                         ▼                            │
│  ┌──────────────────────────────────────────────┐    │
│  │           PostgreSQL Database                 │    │
│  └──────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Runtime** | Node.js 18+ | Server-side execution |
| **Framework** | Express.js | REST API + middleware |
| **Database** | PostgreSQL 14 | Persistent storage |
| **Auth** | JWT + bcrypt | Secure authentication |
| **Real-time** | Socket.io | Live notifications |
| **Web Frontend** | React 18 + Vite | SPA with fast HMR |
| **State** | Context API | Lightweight state management |
| **Charts** | Recharts | Data visualization |
| **Mobile** | React Native + Expo | Cross-platform mobile app |
| **Navigation** | React Navigation | Stack + Tab navigation |
| **Storage** | AsyncStorage | Client-side persistence |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18 or higher
- **PostgreSQL** 14 or higher
- **npm** or **yarn**
- **Expo CLI** (for mobile development)

### Installation

```bash
# Clone the repository
git clone https://github.com/Jashwanth33/petsphere-ai.git
cd petsphere-ai

# Install all dependencies (monorepo)
npm install
```

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# Run migrations
npm run migrate

# Seed sample data
npm run seed

# Start development server
npm run dev
```

Backend runs at `http://localhost:5000`

### Web Frontend Setup

```bash
cd web

# Install dependencies
npm install

# Start development server
npm run dev
```

Web app runs at `http://localhost:3000`

### Mobile App Setup

```bash
cd mobile

# Install dependencies
npm install

# Start Expo development server
npx expo start
```

Scan the QR code with **Expo Go** on your device.

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/register` | Register new user |
| `POST` | `/api/v1/auth/login` | Login |
| `GET` | `/api/v1/auth/profile` | Get user profile |

### Pets
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/pets` | List all pets |
| `POST` | `/api/v1/pets` | Create a pet |
| `GET` | `/api/v1/pets/:id` | Get pet details |
| `GET` | `/api/v1/pets/:id/lineage` | Get family tree |

### Marketplace
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/marketplace` | Browse listings |
| `POST` | `/api/v1/marketplace` | Create listing |
| `POST` | `/api/v1/marketplace/:id/favorite` | Toggle favorite |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/products` | Browse products |
| `POST` | `/api/v1/products` | Create product |
| `POST` | `/api/v1/products/orders` | Place order |

### Breeding
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/breeding` | Create breeding record |
| `POST` | `/api/v1/breeding/compatibility` | AI compatibility check |
| `POST` | `/api/v1/breeding/inbreeding-check` | Inbreeding detection |
| `GET` | `/api/v1/breeding/:petId/pedigree` | Generate certificate |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/health/dashboard` | Health overview |
| `POST` | `/api/v1/health/records` | Add health record |

### AI Features
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/ai/health-assistant` | Symptom analysis |
| `POST` | `/api/v1/ai/symptom-checker` | Multi-symptom check |
| `POST` | `/api/v1/ai/food-recognition` | Food safety check |
| `POST` | `/api/v1/ai/diet-analyzer` | Diet analysis |
| `POST` | `/api/v1/ai/clothing-preview` | Size recommendations |

### Community
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/community/posts` | Browse posts |
| `POST` | `/api/v1/community/posts` | Create post |
| `POST` | `/api/v1/community/posts/:id/like` | Like post |

---

## 📁 Project Structure

```
petsphere-ai/
├── backend/
│   ├── src/
│   │   ├── config/          # Database, migrations, seeds
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/       # Auth, upload, error handling
│   │   ├── routes/          # API routes
│   │   └── server.js        # Entry point
│   ├── .env.example
│   └── package.json
├── web/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # React context (auth)
│   │   ├── pages/           # Page components
│   │   ├── services/        # API client
│   │   └── App.jsx          # Root component
│   └── package.json
├── mobile/
│   ├── src/
│   │   ├── navigation/      # Navigation configuration
│   │   ├── screens/         # Screen components
│   │   └── services/        # API client
│   ├── App.js               # Entry point
│   └── app.json
├── .gitignore
├── package.json             # Monorepo root config
└── README.md
```

---

## 🔑 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Buyer | `buyer@petsphere.com` | `password123` |
| Seller | `john@petsphere.com` | `password123` |
| Breeder | `sarah@petsphere.com` | `password123` |
| Vet | `dr.mike@petsphere.com` | `password123` |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ for pets and their humans**

[⬆ Back to Top](#-petsphere)

</div>
