import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Shield,
  Ban,
  Sparkles,
} from "lucide-react";
import {
  getPokemon,
  getPokemonForm,
  getEvolutionChain,
  TYPE_CHART,
  TYPE_COLORS,
} from "../../services/pokeapi";
import type { Pokemon, EvolutionNode, PokemonType } from "../../types/pokemon";
import { TypeBadge } from "../../components/TypeBadge/TypeBadge";
import { MovesTable } from "../../components/MovesTable/MovesTable";
import "./PokemonDetail.css";

export function PokemonDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [evolutionChain, setEvolutionChain] = useState<EvolutionNode | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showShiny, setShowShiny] = useState(false);
  const [selectedForm, setSelectedForm] = useState<string | null>(null);
  const [loadingForm, setLoadingForm] = useState(false);

  useEffect(() => {
    async function loadPokemon() {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);

        const pokemonData = await getPokemon(id);
        setPokemon(pokemonData);

        // Load evolution chain
        if (pokemonData.evolutionChainId) {
          const chain = await getEvolutionChain(pokemonData.evolutionChainId);
          setEvolutionChain(chain.chain);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load Pokémon");
      } finally {
        setLoading(false);
      }
    }

    loadPokemon();
  }, [id]);

  // Handle form selection change
  const handleFormChange = async (formName: string) => {
    if (formName === selectedForm || loadingForm) return;

    setLoadingForm(true);
    setSelectedForm(formName);

    try {
      const formData = await getPokemonForm(formName);
      setPokemon(formData);
    } catch (err) {
      console.error("Failed to load form:", err);
    } finally {
      setLoadingForm(false);
    }
  };

  if (loading) {
    return (
      <div className="pokemon-detail">
        <div className="container">
          <div className="pokemon-loading">
            <div className="spinner" />
            <p>Loading Pokémon...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !pokemon) {
    return (
      <div className="pokemon-detail">
        <div className="container">
          <div className="pokemon-error">
            <h2>
              <AlertTriangle className="icon-inline" /> Error
            </h2>
            <p>{error || "Pokémon not found"}</p>
            <button className="back-button" onClick={() => navigate("/")}>
              <ArrowLeft size={16} /> Back to Pokédex
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Prepare stats for radar chart
  const radarData = [
    { stat: "HP", value: pokemon.stats.hp, fullMark: 255 },
    { stat: "Attack", value: pokemon.stats.attack, fullMark: 255 },
    { stat: "Defense", value: pokemon.stats.defense, fullMark: 255 },
    { stat: "Sp. Atk", value: pokemon.stats.specialAttack, fullMark: 255 },
    { stat: "Sp. Def", value: pokemon.stats.specialDefense, fullMark: 255 },
    { stat: "Speed", value: pokemon.stats.speed, fullMark: 255 },
  ];

  // Calculate type effectiveness
  const weaknesses: { type: PokemonType; multiplier: number }[] = [];
  const resistances: { type: PokemonType; multiplier: number }[] = [];
  const immunities: PokemonType[] = [];

  const allTypes: PokemonType[] = [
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

  allTypes.forEach((attackingType) => {
    let multiplier = 1;
    pokemon.types.forEach((defendingType) => {
      multiplier *= TYPE_CHART[attackingType][defendingType];
    });

    if (multiplier === 0) {
      immunities.push(attackingType);
    } else if (multiplier > 1) {
      weaknesses.push({ type: attackingType, multiplier });
    } else if (multiplier < 1) {
      resistances.push({ type: attackingType, multiplier });
    }
  });

  const artwork = showShiny
    ? pokemon.sprites.officialArtworkShiny ||
      pokemon.sprites.frontShiny ||
      pokemon.sprites.default
    : pokemon.sprites.officialArtwork || pokemon.sprites.default;

  const primaryType = pokemon.types[0];
  const primaryColor = TYPE_COLORS[primaryType];

  return (
    <div className="pokemon-detail">
      <div className="container">
        <button className="back-button" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>

        {/* Hero Section */}
        <div className="pokemon-hero">
          <div className="pokemon-hero-left">
            <img src={artwork} alt={pokemon.name} className="pokemon-artwork" />
            <div className="sprite-toggle">
              <button
                className={!showShiny ? "active" : ""}
                onClick={() => setShowShiny(false)}
              >
                Normal
              </button>
              <button
                className={showShiny ? "active" : ""}
                onClick={() => setShowShiny(true)}
              >
                <Sparkles size={16} /> Shiny
              </button>
            </div>

            {/* Form Selector */}
            {pokemon.forms && pokemon.forms.length > 1 && (
              <div className="form-selector">
                <label className="form-selector-label">Form:</label>
                <select
                  className="form-selector-dropdown"
                  value={selectedForm || pokemon.name}
                  onChange={(e) => handleFormChange(e.target.value)}
                  disabled={loadingForm}
                >
                  {pokemon.forms.map((form) => (
                    <option key={form.name} value={form.name}>
                      {form.isDefault ? "Default" : form.formName}
                      {form.isMega && " (Mega)"}
                      {form.isGmax && " (GMax)"}
                    </option>
                  ))}
                </select>
                {loadingForm && (
                  <span className="form-loading">Loading...</span>
                )}
              </div>
            )}
          </div>

          <div className="pokemon-hero-right">
            <span className="pokemon-number">
              #{String(pokemon.id).padStart(4, "0")}
            </span>
            <h1 className="pokemon-name">{pokemon.name}</h1>
            <p className="pokemon-species">{pokemon.species}</p>

            <div className="pokemon-types">
              {pokemon.types.map((type) => (
                <TypeBadge key={type} type={type} size="lg" />
              ))}
            </div>

            <div className="pokemon-info-grid">
              <div className="info-item">
                <div className="info-label">Height</div>
                <div className="info-value">
                  {(pokemon.height / 10).toFixed(1)} m
                </div>
              </div>
              <div className="info-item">
                <div className="info-label">Weight</div>
                <div className="info-value">
                  {(pokemon.weight / 10).toFixed(1)} kg
                </div>
              </div>
              <div className="info-item">
                <div className="info-label">Catch Rate</div>
                <div className="info-value">{pokemon.captureRate}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Base Happiness</div>
                <div className="info-value">{pokemon.baseHappiness}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Base Stats Section */}
        <section className="pokemon-section">
          <h2 className="section-title">Base Stats</h2>
          <div className="stats-container">
            <div className="stats-bars">
              {[
                { name: "HP", value: pokemon.stats.hp, color: "#ff5959" },
                {
                  name: "Attack",
                  value: pokemon.stats.attack,
                  color: "#f5ac78",
                },
                {
                  name: "Defense",
                  value: pokemon.stats.defense,
                  color: "#fae078",
                },
                {
                  name: "Sp. Atk",
                  value: pokemon.stats.specialAttack,
                  color: "#9db7f5",
                },
                {
                  name: "Sp. Def",
                  value: pokemon.stats.specialDefense,
                  color: "#a7db8d",
                },
                { name: "Speed", value: pokemon.stats.speed, color: "#fa92b2" },
              ].map((stat) => (
                <div key={stat.name} className="stat-row">
                  <span className="stat-name">{stat.name}</span>
                  <span className="stat-value">{stat.value}</span>
                  <div className="stat-bar">
                    <div
                      className="stat-bar-fill"
                      style={{
                        width: `${(stat.value / 255) * 100}%`,
                        background: stat.color,
                      }}
                    />
                  </div>
                  <span className="stat-max">255</span>
                </div>
              ))}
              <div className="stat-total">
                <span>Total</span>
                <span>{pokemon.stats.total}</span>
              </div>
            </div>

            <div className="stats-chart">
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis
                    dataKey="stat"
                    tick={{ fill: "#a0aec0", fontSize: 12 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 255]}
                    tick={false}
                    axisLine={false}
                  />
                  <Radar
                    name="Stats"
                    dataKey="value"
                    stroke={primaryColor}
                    fill={primaryColor}
                    fillOpacity={0.4}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Abilities Section */}
        <section className="pokemon-section">
          <h2 className="section-title">Abilities</h2>
          <div className="abilities-grid">
            {pokemon.abilities.map((ability) => (
              <div key={ability.name} className="ability-card">
                <div className="ability-name">
                  {ability.name}
                  {ability.isHidden && (
                    <span className="ability-hidden">Hidden</span>
                  )}
                </div>
                <div className="ability-slot">Slot {ability.slot}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Competitive Data Section */}
        <section className="pokemon-section">
          <h2 className="section-title">Competitive Data</h2>
          <div className="competitive-container">
            <div className="competitive-card">
              <h4>EV Yields</h4>
              <div className="ev-yields-grid">
                {[
                  { name: "HP", value: pokemon.evYields.hp },
                  { name: "Attack", value: pokemon.evYields.attack },
                  { name: "Defense", value: pokemon.evYields.defense },
                  { name: "Sp. Atk", value: pokemon.evYields.specialAttack },
                  { name: "Sp. Def", value: pokemon.evYields.specialDefense },
                  { name: "Speed", value: pokemon.evYields.speed },
                ]
                  .filter((stat) => stat.value > 0)
                  .map((stat) => (
                    <div key={stat.name} className="ev-yield-item">
                      <span className="ev-stat-name">{stat.name}</span>
                      <span className="ev-stat-value">+{stat.value}</span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="competitive-card">
              <h4>Training Info</h4>
              <div className="training-info">
                <div className="training-item">
                  <span className="training-label">Base Exp</span>
                  <span className="training-value">{pokemon.stats.total}</span>
                </div>
                <div className="training-item">
                  <span className="training-label">Growth Rate</span>
                  <span className="training-value">
                    {pokemon.growthRate.replace(/-/g, " ")}
                  </span>
                </div>
                <div className="training-item">
                  <span className="training-label">Egg Groups</span>
                  <span className="training-value">
                    {pokemon.eggGroups.join(", ") || "None"}
                  </span>
                </div>
                <div className="training-item">
                  <span className="training-label">Gender Ratio</span>
                  <span className="training-value">
                    {pokemon.genderRate === -1
                      ? "Genderless"
                      : `${(((8 - pokemon.genderRate) / 8) * 100).toFixed(1)}% ♂ / ${((pokemon.genderRate / 8) * 100).toFixed(1)}% ♀`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Type Effectiveness Section */}
        <section className="pokemon-section">
          <h2 className="section-title">Type Effectiveness</h2>
          <div className="type-effectiveness">
            <div className="effectiveness-column">
              <h4>
                <AlertTriangle size={18} /> Weaknesses
              </h4>
              <div className="effectiveness-list">
                {weaknesses.length === 0 ? (
                  <span style={{ color: "var(--color-text-muted)" }}>None</span>
                ) : (
                  weaknesses.map(({ type, multiplier }) => (
                    <div key={type} className="effectiveness-item">
                      <TypeBadge type={type} size="sm" />
                      <span className="effectiveness-multiplier">
                        ×{multiplier}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="effectiveness-column">
              <h4>
                <Shield size={18} /> Resistances
              </h4>
              <div className="effectiveness-list">
                {resistances.length === 0 ? (
                  <span style={{ color: "var(--color-text-muted)" }}>None</span>
                ) : (
                  resistances.map(({ type, multiplier }) => (
                    <div key={type} className="effectiveness-item">
                      <TypeBadge type={type} size="sm" />
                      <span className="effectiveness-multiplier">
                        ×{multiplier}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {immunities.length > 0 && (
              <div
                className="effectiveness-column"
                style={{ gridColumn: "1 / -1" }}
              >
                <h4>
                  <Ban size={18} /> Immunities
                </h4>
                <div className="effectiveness-list">
                  {immunities.map((type) => (
                    <div key={type} className="effectiveness-item">
                      <TypeBadge type={type} size="sm" />
                      <span className="effectiveness-multiplier">×0</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Moves Section */}
        <MovesTable moves={pokemon.moves} pokemonTypes={pokemon.types} />

        {/* Evolution Chain Section */}
        {evolutionChain && (
          <section className="pokemon-section">
            <h2 className="section-title">Evolution Chain</h2>
            <div className="evolution-chain">
              <EvolutionChainDisplay
                node={evolutionChain}
                currentId={pokemon.id}
              />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

// Evolution chain component
function EvolutionChainDisplay({
  node,
  currentId,
}: {
  node: EvolutionNode;
  currentId: number;
}) {
  const isCurrent = node.id === currentId;

  return (
    <>
      <Link
        to={`/pokemon/${node.id}`}
        className="evolution-node"
        style={{ opacity: isCurrent ? 1 : 0.7 }}
      >
        <div
          className="evolution-sprite"
          style={{
            border: isCurrent
              ? "3px solid var(--color-accent-primary)"
              : "none",
          }}
        >
          <img src={node.sprite} alt={node.name} />
        </div>
        <span className="evolution-name">{node.name}</span>
      </Link>

      {node.evolvesTo.map((next, index) => {
        const details = next.evolutionDetails?.[0];
        let condition = "";

        if (details) {
          if (details.minLevel) condition = `Level ${details.minLevel}`;
          else if (details.item) condition = details.item.replace(/-/g, " ");
          else if (details.minHappiness)
            condition = `Happiness ${details.minHappiness}`;
          else if (details.trigger === "trade") condition = "Trade";
          else if (details.timeOfDay) condition = details.timeOfDay;
          else condition = details.trigger.replace(/-/g, " ");
        }

        return (
          <div
            key={`${node.id}-${next.id}-${index}`}
            style={{ display: "contents" }}
          >
            <div className="evolution-arrow">
              <span className="evolution-arrow-icon">
                <ArrowRight size={20} />
              </span>
              {condition && (
                <span className="evolution-condition">{condition}</span>
              )}
            </div>
            <EvolutionChainDisplay node={next} currentId={currentId} />
          </div>
        );
      })}
    </>
  );
}
