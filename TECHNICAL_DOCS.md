# PokéDex Ultimate - Technical Documentation

Complete technical reference for the PokéDex application including architecture, API endpoints, database schemas, and component documentation.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Frontend](#frontend)
3. [Backend API](#backend-api)
4. [Database Schemas](#database-schemas)
5. [Authentication](#authentication)
6. [Services & Utilities](#services--utilities)
7. [Type Definitions](#type-definitions)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (Vite + React)                 │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐    │
│  │ HomePage│ │ Detail  │ │  Team   │ │  Game   │ │  Calc   │    │
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘    │
│       └───────────┴───────────┴───────────┴───────────┘         │
│                              │                                  │
│                   ┌──────────▼───────────┐                      │
│                   │    Services Layer    │                      │
│                   │  pokeapi.ts │ api.ts │                      │
│                   └──────────┬───────────┘                      │
└──────────────────────────────┼──────────────────────────────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
        ▼                      ▼                      ▼
┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│   PokéAPI     │     │  Express.js   │     │   Service     │
│  (External)   │     │   Backend     │     │   Worker      │
│               │     │               │     │   (PWA)       │
└───────────────┘     └───────┬───────┘     └───────────────┘
                              │
                      ┌───────▼───────┐
                      │   MongoDB     │
                      │   Database    │
                      └───────────────┘
```

---

## Frontend

### Pages

| Route              | Component        | Description                     |
| ------------------ | ---------------- | ------------------------------- |
| `/`                | `HomePage`       | Pokémon grid with search/filter |
| `/pokemon/:id`     | `PokemonDetail`  | Full Pokémon info with stats    |
| `/types`           | `TypeChart`      | Interactive type effectiveness  |
| `/generations`     | `Generations`    | Browse by generation            |
| `/team-builder`    | `TeamBuilder`    | Create and save teams           |
| `/compare`         | `Compare`        | Compare up to 3 Pokémon         |
| `/random`          | `Random`         | Random Pokémon generator        |
| `/game`            | `Game`           | "Who's That Pokémon?"           |
| `/damage-calc`     | `DamageCalc`     | Damage calculator tool          |
| `/shiny-simulator` | `ShinySimulator` | Shiny hunting simulator         |

### Key Components

#### `TypeBadge`

Renders a colored type badge.

```tsx
<TypeBadge type="fire" size="sm" | "md" | "lg" />
```

#### `PokemonCard`

Clickable card for Pokémon grid.

```tsx
<PokemonCard pokemon={pokemonListItem} />
```

#### `MovesTable`

Tabbed moves display with STAB highlighting.

```tsx
<MovesTable moves={pokemon.moves} pokemonTypes={pokemon.types} />
```

### State Management

Uses React hooks (useState, useEffect, useMemo) with local component state. No global state library - API data is fetched per-page and cached in the `pokeapi.ts` service.

---

## Backend API

Base URL: `http://localhost:3001/api`

### Authentication Endpoints

#### `POST /api/auth/register`

Register a new user.

**Request Body:**

```json
{
  "username": "trainer123",
  "email": "trainer@pokemon.com",
  "password": "pikachu123"
}
```

**Response:** `201 Created`

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "...", "username": "trainer123" }
}
```

#### `POST /api/auth/login`

Authenticate user.

**Request Body:**

```json
{
  "email": "trainer@pokemon.com",
  "password": "pikachu123"
}
```

**Response:** `200 OK` with JWT token

---

### Teams Endpoints

All team endpoints require `Authorization: Bearer <token>` header.

#### `GET /api/teams`

Get all teams for authenticated user.

#### `POST /api/teams`

Create a new team.

**Request Body:**

```json
{
  "name": "My Dream Team",
  "pokemon": [
    {
      "id": 6,
      "name": "charizard",
      "types": ["fire", "flying"],
      "sprite": "..."
    },
    { "id": 25, "name": "pikachu", "types": ["electric"], "sprite": "..." }
  ]
}
```

#### `PUT /api/teams/:id`

Update an existing team.

#### `DELETE /api/teams/:id`

Delete a team.

---

### Scores Endpoints

#### `GET /api/scores`

Get top 10 game scores.

**Response:**

```json
[
  { "username": "AshKetchum", "score": 1500, "streak": 15 },
  { "username": "Misty", "score": 1200, "streak": 12 }
]
```

#### `POST /api/scores`

Submit a game score (requires auth).

---

### Moves Endpoints

#### `GET /api/moves/:identifier`

Get move details by ID or name.

**Response:**

```json
{
  "id": 85,
  "name": "thunderbolt",
  "type": "electric",
  "damage_class": "special",
  "power": 90,
  "accuracy": 100,
  "pp": 15,
  "effect_entries": [{ "effect": "...", "short_effect": "..." }]
}
```

#### `GET /api/moves?type=fire&damage_class=special`

Search moves with filters.

---

## Database Schemas

### User Schema

```typescript
{
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // bcrypt hashed
  createdAt: { type: Date, default: Date.now }
}
```

### Team Schema

```typescript
{
  userId: { type: ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  pokemon: [{
    id: Number,
    name: String,
    types: [String],
    sprite: String
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### Score Schema

```typescript
{
  userId: { type: ObjectId, ref: 'User' },
  username: { type: String, required: true },
  score: { type: Number, required: true },
  streak: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
}
```

### Move Schema

```typescript
{
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, required: true },
  damage_class: { type: String, enum: ['physical', 'special', 'status'] },
  power: Number,
  accuracy: Number,
  pp: Number,
  priority: Number,
  effect_entries: [{
    effect: String,
    short_effect: String
  }]
}
```

---

## Authentication

Uses JWT (JSON Web Tokens) for stateless authentication.

### Flow

1. User registers/logs in → Backend returns JWT
2. Frontend stores token in localStorage
3. Protected requests include `Authorization: Bearer <token>` header
4. Backend middleware validates token and attaches user to request

### JWT Payload

```typescript
{
  userId: string,
  username: string,
  iat: number,     // Issued at
  exp: number      // Expires in 7 days
}
```

---

## Services & Utilities

### `pokeapi.ts`

Primary service for fetching Pokémon data with caching.

```typescript
// Fetch all Pokémon (cached)
getAllPokemon(): Promise<PokemonListItem[]>

// Fetch single Pokémon with full details
getPokemon(idOrName: string | number): Promise<Pokemon>

// Fetch alternate form
getPokemonForm(formName: string): Promise<Pokemon>

// Fetch evolution chain
getEvolutionChain(id: number): Promise<EvolutionChain>

// Type effectiveness chart
TYPE_CHART: Record<PokemonType, Record<PokemonType, number>>

// Type colors for styling
TYPE_COLORS: Record<PokemonType, string>
```

**Caching:** Uses in-memory Map cache to prevent redundant API calls.

**Throttling:** Batch processing (10 requests at a time) to prevent browser resource exhaustion.

### `api.ts`

Service for backend API calls.

```typescript
// Auth
login(email, password): Promise<AuthResponse>
register(username, email, password): Promise<AuthResponse>

// Teams
getTeams(): Promise<Team[]>
saveTeam(team): Promise<Team>
deleteTeam(id): Promise<void>

// Scores
getScores(): Promise<Score[]>
submitScore(score, streak): Promise<Score>

// Moves
getMove(identifier): Promise<MoveDetail>
```

---

## Type Definitions

### Core Types (`src/types/pokemon.ts`)

```typescript
type PokemonType =
  | "normal"
  | "fire"
  | "water"
  | "electric"
  | "grass"
  | "ice"
  | "fighting"
  | "poison"
  | "ground"
  | "flying"
  | "psychic"
  | "bug"
  | "rock"
  | "ghost"
  | "dragon"
  | "dark"
  | "steel"
  | "fairy";

interface Stats {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
  total?: number;
}

interface Pokemon {
  id: number;
  name: string;
  types: PokemonType[];
  stats: Stats;
  abilities: Ability[];
  sprites: Sprites;
  height: number;
  weight: number;
  evolutionChainId?: number;
  generation: number;
  species: string;
  genderRate: number;
  captureRate: number;
  baseHappiness: number;
  growthRate: string;
  eggGroups: string[];
  hatchCounter: number;
  evYields: Stats;
  forms: PokemonForm[];
  moves: MoveEntry[];
}

interface PokemonListItem {
  id: number;
  name: string;
  types: PokemonType[];
  sprite: string;
  generation: number;
}

interface PokemonForm {
  name: string;
  formName: string;
  isDefault: boolean;
  isMega: boolean;
  isGmax: boolean;
  sprites: Sprites;
}
```

---

## Environment Variables

### Frontend (`.env`)

```env
VITE_API_URL=http://localhost:3001/api
```

### Backend (`server/.env`)

```env
MONGODB_URI=mongodb://localhost:27017/pokedex
JWT_SECRET=your_super_secret_jwt_key_here
PORT=3001
FRONTEND_URL=http://localhost:5173
```

---

## Build & Deploy

### Production Build

```bash
# Frontend
npm run build    # Outputs to dist/

# Backend
cd server
npm run build    # Compiles TypeScript to dist/
```

### PWA Configuration

The app is configured as a PWA via `vite-plugin-pwa`:

- **Manifest**: Auto-generated with app name, icons, theme colors
- **Service Worker**: Caches static assets and API responses
- **Install Prompt**: Browser shows "Add to Home Screen" option

---

## Seeding Data

### Seed Moves Database

```bash
cd server
npx tsx src/seedMoves.ts
```

This fetches all moves from PokéAPI and populates MongoDB for faster local queries.

---

## Performance Considerations

1. **API Throttling**: Batch fetches to 10 concurrent requests
2. **In-Memory Cache**: Prevents redundant PokéAPI calls
3. **Lazy Loading**: Pages load data on-demand
4. **PWA Caching**: Service Worker caches for offline use

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Submit a pull request

---

_Last updated: January 2026_
