import { useState } from "react";
import { Link } from "react-router-dom";
import { getPokemon, GENERATIONS } from "../../services/pokeapi";
import type { Pokemon, PokemonType } from "../../types/pokemon";
import { TypeBadge } from "../../components/TypeBadge/TypeBadge";
import {
  Dices,
  Shuffle,
  ArrowRight,
  Ruler,
  Weight,
  Activity,
} from "lucide-react";
import "./Random.css";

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

export function Random() {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState<PokemonType | "">("");
  const [genFilter, setGenFilter] = useState<number | "">("");
  const [animationKey, setAnimationKey] = useState(0);

  const generateRandom = async () => {
    setLoading(true);

    try {
      // Determine ID range based on generation
      let minId = 1;
      let maxId = 1025;

      if (genFilter) {
        const gen = GENERATIONS.find((g) => g.id === genFilter);
        if (gen) {
          minId = gen.pokemonRange.start;
          maxId = gen.pokemonRange.end;
        }
      }

      // Try up to 10 times to find a Pokemon matching the type filter
      for (let attempt = 0; attempt < 10; attempt++) {
        const randomId =
          Math.floor(Math.random() * (maxId - minId + 1)) + minId;
        const data = await getPokemon(randomId);

        if (!typeFilter || data.types.includes(typeFilter)) {
          setPokemon(data);
          setAnimationKey((prev) => prev + 1);
          break;
        }
      }
    } catch (err) {
      console.error("Failed to get random Pokemon:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="random-page">
      <div className="container">
        <header className="random-header">
          <h1 className="random-title">
            <Dices className="icon-inline" /> Random Pokémon
          </h1>
          <p className="random-subtitle">
            Discover a random Pokémon with optional filters
          </p>
        </header>

        <div className="random-filters">
          <div className="random-filter">
            <label>Type:</label>
            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as PokemonType | "")
              }
            >
              <option value="">Any Type</option>
              {ALL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="random-filter">
            <label>Generation:</label>
            <select
              value={genFilter}
              onChange={(e) =>
                setGenFilter(e.target.value ? Number(e.target.value) : "")
              }
            >
              <option value="">Any Gen</option>
              {GENERATIONS.map((gen) => (
                <option key={gen.id} value={gen.id}>
                  Gen {gen.id} ({gen.region})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="random-display">
          {pokemon ? (
            <div className="random-pokemon" key={animationKey}>
              <img
                src={pokemon.sprites.officialArtwork || pokemon.sprites.default}
                alt={pokemon.name}
                className="random-artwork"
              />
              <div className="random-number">
                #{String(pokemon.id).padStart(4, "0")}
              </div>
              <h2 className="random-name">{pokemon.name}</h2>
              <div className="random-types">
                {pokemon.types.map((type) => (
                  <TypeBadge key={type} type={type} size="lg" />
                ))}
              </div>
              <div className="random-stats">
                <div className="random-stat">
                  <div className="random-stat-value">
                    <Activity size={16} /> {pokemon.stats.total}
                  </div>
                  <div className="random-stat-label">Total Stats</div>
                </div>
                <div className="random-stat">
                  <div className="random-stat-value">
                    <Ruler size={16} /> {(pokemon.height / 10).toFixed(1)}m
                  </div>
                  <div className="random-stat-label">Height</div>
                </div>
                <div className="random-stat">
                  <div className="random-stat-value">
                    <Weight size={16} /> {(pokemon.weight / 10).toFixed(1)}kg
                  </div>
                  <div className="random-stat-label">Weight</div>
                </div>
              </div>

              <Link to={`/pokemon/${pokemon.id}`} className="view-details-link">
                View Full Details <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="random-empty">
              <div className="random-empty-icon">
                <Dices size={64} />
              </div>
              <p>Click the button below to discover a random Pokémon!</p>
            </div>
          )}

          <button
            className="random-button"
            onClick={generateRandom}
            disabled={loading}
          >
            <span className="random-button-icon">
              {loading ? <Activity className="spin" /> : <Shuffle />}
            </span>
            {loading
              ? "Generating..."
              : pokemon
                ? "Another!"
                : "Generate Random"}
          </button>
        </div>
      </div>
    </div>
  );
}
