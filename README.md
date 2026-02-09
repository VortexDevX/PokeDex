# ⚡ PokéDex Ultimate

The Ultimate Pokémon Encyclopedia - A full-stack web application featuring all 1000+ Pokémon with comprehensive data, interactive tools, and fun games.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)
![MongoDB](https://img.shields.io/badge/MongoDB-6-47A248?logo=mongodb)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express)

## ✨ Features

### 🔍 Core Pokédex

- Browse all 1000+ Pokémon with instant search
- Filter by Type and Generation
- Sort by Stats, Name, or Pokédex Number
- Dark/Light theme toggle

### 📊 Detailed Pokémon Pages

- Stats with radar chart visualization
- Type effectiveness (weaknesses, resistances, immunities)
- Abilities with hidden ability indicator
- Evolution chains with conditions
- **Forms & Variants** - View Mega, Alolan, Galarian forms
- **Competitive Data** - EV Yields, Growth Rate, Gender Ratio
- **Moves Table** - Level-up, TM/HM, Egg, Tutor moves with STAB highlighting

### 🛠️ Tools

- **Team Builder** - Create 6-Pokémon teams with type coverage analysis
- **Comparison** - Compare up to 3 Pokémon side-by-side
- **Random Generator** - Discover Pokémon with filters
- **Damage Calculator** - Calculate move damage with STAB, crits, weather
- **Type Chart** - Interactive type effectiveness matrix

### 🎮 Games & Fun

- **"Who's That Pokémon?"** - Silhouette guessing game with leaderboard
- **Shiny Simulator** - Experience shiny hunting with 8 methods

### 📱 PWA Support

- Installable as native app
- Works offline after initial load

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd PokeDex

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
```

### Environment Setup

Create `server/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/pokedex
JWT_SECRET=your_super_secret_jwt_key
PORT=3001
FRONTEND_URL=http://localhost:5173
```

### Running the App

```bash
# Terminal 1: Start backend
cd server
npm run dev

# Terminal 2: Start frontend
npm run dev
```

Open http://localhost:5173

## 📁 Project Structure

```
PokeDex/
├── src/                    # Frontend source
│   ├── components/         # Reusable UI components
│   ├── pages/              # Page components
│   ├── services/           # API and data services
│   └── types/              # TypeScript interfaces
├── server/                 # Backend source
│   ├── src/
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # Express routes
│   │   └── index.ts        # Server entry point
└── public/                 # Static assets
```

## 📖 Documentation

See [TECHNICAL_DOCS.md](./TECHNICAL_DOCS.md) for:

- Complete API reference
- Database schema details
- Architecture overview
- Component documentation

## 🎨 Tech Stack

| Layer       | Technology                           |
| ----------- | ------------------------------------ |
| Frontend    | React 18, TypeScript, Vite, Recharts |
| Styling     | Vanilla CSS with CSS Variables       |
| Backend     | Express.js, TypeScript               |
| Database    | MongoDB, Mongoose                    |
| Auth        | JWT (JSON Web Tokens)                |
| PWA         | vite-plugin-pwa                      |
| Data Source | PokéAPI                              |

## 📝 License

MIT License - feel free to use for personal or commercial projects.

---

Built with ❤️ for Pokémon fans everywhere
