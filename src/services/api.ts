// API client for backend
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

// Token management
let authToken: string | null = localStorage.getItem("pokedex_token");

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem("pokedex_token", token);
  } else {
    localStorage.removeItem("pokedex_token");
  }
}

export function getAuthToken() {
  return authToken;
}

export function isAuthenticated() {
  return !!authToken;
}

// Fetch wrapper with auth
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (authToken) {
    (headers as Record<string, string>)[
      "Authorization"
    ] = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "API request failed");
  }

  return data;
}

// Auth API
export interface User {
  id: string;
  username: string;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
}

export async function register(
  username: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });

  if (response.data?.token) {
    setAuthToken(response.data.token);
  }

  return response;
}

export async function login(
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (response.data?.token) {
    setAuthToken(response.data.token);
  }

  return response;
}

export function logout() {
  setAuthToken(null);
  localStorage.removeItem("pokedex_user");
}

// Get stored user
export function getStoredUser(): User | null {
  const stored = localStorage.getItem("pokedex_user");
  return stored ? JSON.parse(stored) : null;
}

export function setStoredUser(user: User | null) {
  if (user) {
    localStorage.setItem("pokedex_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("pokedex_user");
  }
}

// Teams API
export interface TeamMember {
  pokemonId: number;
  name: string;
  sprite: string;
  types: string[];
}

export interface Team {
  _id: string;
  name: string;
  members: TeamMember[];
  createdAt: string;
  updatedAt: string;
}

export async function getTeams(): Promise<{ success: boolean; data: Team[] }> {
  return apiFetch("/teams");
}

export async function createTeam(
  name: string,
  members: TeamMember[]
): Promise<{ success: boolean; data: Team }> {
  return apiFetch("/teams", {
    method: "POST",
    body: JSON.stringify({ name, members }),
  });
}

export async function updateTeam(
  id: string,
  name: string,
  members: TeamMember[]
): Promise<{ success: boolean; data: Team }> {
  return apiFetch(`/teams/${id}`, {
    method: "PUT",
    body: JSON.stringify({ name, members }),
  });
}

export async function deleteTeam(id: string): Promise<{ success: boolean }> {
  return apiFetch(`/teams/${id}`, {
    method: "DELETE",
  });
}

// Game API
export interface GameScore {
  _id: string;
  username: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  gameMode: string;
  createdAt: string;
}

export async function getLeaderboard(
  mode = "classic",
  limit = 10
): Promise<{ success: boolean; data: GameScore[] }> {
  return apiFetch(`/game/leaderboard?mode=${mode}&limit=${limit}`);
}

// Moves API
export interface MoveDetail {
  id: number;
  name: string;
  type: string;
  damage_class: "physical" | "special" | "status";
  power: number | null;
  accuracy: number | null;
  pp: number;
  effect_entries: { effect: string; short_effect: string }[];
}

export async function getMove(
  identifier: string | number
): Promise<{ success: boolean; data: MoveDetail }> {
  return apiFetch(`/moves/${identifier}`);
}

export async function submitScore(
  username: string,
  score: number,
  correctAnswers: number,
  totalQuestions: number,
  gameMode = "classic"
): Promise<{ success: boolean; data: { score: GameScore; rank: number } }> {
  return apiFetch("/game/score", {
    method: "POST",
    body: JSON.stringify({
      username,
      score,
      correctAnswers,
      totalQuestions,
      gameMode,
    }),
  });
}
