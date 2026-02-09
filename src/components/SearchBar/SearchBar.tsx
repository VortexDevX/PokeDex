import { GENERATIONS } from "../../services/pokeapi";
import type { PokemonType } from "../../types/pokemon";
import "./SearchBar.css";

const ALL_TYPES: PokemonType[] = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
];

interface SearchBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  typeFilter: PokemonType | "";
  onTypeFilterChange: (value: PokemonType | "") => void;
  genFilter: number | "";
  onGenFilterChange: (value: number | "") => void;
  sortBy: string;
  onSortChange: (value: string) => void;
  resultCount: number;
}

export function SearchBar({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  genFilter,
  onGenFilterChange,
  sortBy,
  onSortChange,
  resultCount,
}: SearchBarProps) {
  return (
    <div className="search-filters">
      <div className="search-input-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Search Pokémon by name or number..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label className="filter-label">Type</label>
        <select
          className="filter-select"
          value={typeFilter}
          onChange={(e) =>
            onTypeFilterChange(e.target.value as PokemonType | "")
          }
        >
          <option value="">All Types</option>
          {ALL_TYPES.map((type) => (
            <option key={type} value={type}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label">Gen</label>
        <select
          className="filter-select"
          value={genFilter}
          onChange={(e) =>
            onGenFilterChange(e.target.value ? Number(e.target.value) : "")
          }
        >
          <option value="">All Gens</option>
          {GENERATIONS.map((gen) => (
            <option key={gen.id} value={gen.id}>
              Gen {gen.id} • {gen.region}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label">Sort</label>
        <select
          className="filter-select"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="id-asc">Number ↑</option>
          <option value="id-desc">Number ↓</option>
          <option value="name-asc">Name A-Z</option>
          <option value="name-desc">Name Z-A</option>
        </select>
      </div>

      <div className="results-count">
        <span>Showing</span>
        <strong>{resultCount.toLocaleString()}</strong>
        <span>Pokémon</span>
      </div>
    </div>
  );
}
