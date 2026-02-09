import { useState, useEffect, useCallback } from "react";
import { getPokemon } from "../../services/pokeapi";
import { PokemonSearchSelect } from "../../components/PokemonSearchSelect/PokemonSearchSelect";
import type { PokemonListItem } from "../../types/pokemon";
import {
  Sparkles,
  Target,
  BarChart3,
  Search,
  MousePointerClick,
  Play,
  Pause,
  Square,
  RotateCw,
  Lightbulb,
  PartyPopper,
  AlertCircle,
  Timer,
} from "lucide-react";
import "./ShinySimulator.css";

// Shiny hunting methods and their base odds
const HUNTING_METHODS = [
  {
    id: "wild",
    name: "Wild Encounter",
    odds: 4096,
    description: "Base odds in modern games",
  },
  {
    id: "masuda",
    name: "Masuda Method",
    odds: 683,
    description: "Breeding with foreign Pokémon",
  },
  {
    id: "chain",
    name: "Chain Fishing",
    odds: 683,
    description: "Consecutive fishing encounters",
  },
  {
    id: "sos",
    name: "SOS Chain (31+)",
    odds: 683,
    description: "Help chain in Gen 7",
  },
  {
    id: "radar",
    name: "PokéRadar (40+)",
    odds: 99,
    description: "Chain of 40 in Gen 4/6",
  },
  {
    id: "friend-safari",
    name: "Friend Safari",
    odds: 512,
    description: "Gen 6 Friend Safari",
  },
  {
    id: "shiny-charm",
    name: "Wild + Shiny Charm",
    odds: 1365,
    description: "With Shiny Charm item",
  },
  {
    id: "full-odds",
    name: "Full Odds (Gen 2-5)",
    odds: 8192,
    description: "Classic shiny odds",
  },
];

export function ShinySimulator() {
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(25); // Pikachu
  const [selectedPokemon, setSelectedPokemon] =
    useState<PokemonListItem | null>(null);
  const [selectedMethod, setSelectedMethod] = useState(HUNTING_METHODS[0]);

  // Simulation state
  const [encounters, setEncounters] = useState(0);
  const [shiniesFound, setShiniesFound] = useState(0);
  const [isHunting, setIsHunting] = useState(false);
  const [lastShinyAt, setLastShinyAt] = useState<number | null>(null);
  const [showShiny, setShowShiny] = useState(false);
  const [autoHunt, setAutoHunt] = useState(false);
  const [huntSpeed, setHuntSpeed] = useState(100); // ms between encounters
  const [history, setHistory] = useState<number[]>([]);

  // Load Pokemon Data
  useEffect(() => {
    async function load() {
      if (!selectedPokemonId) {
        setSelectedPokemon(null);
        return;
      }
      try {
        const data = await getPokemon(selectedPokemonId);
        setSelectedPokemon({
          id: data.id,
          name: data.name,
          types: data.types,
          sprite: data.sprites.frontDefault || "",
          generation: 1,
        });
      } catch (err) {
        console.error("Failed to load pokemon", err);
      }
    }
    load();
  }, [selectedPokemonId]);

  const doEncounter = useCallback(() => {
    const roll = Math.random() * selectedMethod.odds;
    const isShiny = roll < 1;

    setEncounters((prev) => prev + 1);

    if (isShiny) {
      setShiniesFound((prev) => prev + 1);
      setLastShinyAt(encounters + 1);
      setShowShiny(true);
      setIsHunting(false);
      setAutoHunt(false);
      setHistory((prev) => [...prev, encounters + 1]);

      // Celebration effect - reset after animation
      setTimeout(() => setShowShiny(false), 3000);
    }
  }, [selectedMethod.odds, encounters]);

  // Auto hunt effect
  useEffect(() => {
    if (!autoHunt || !isHunting) return;

    const interval = setInterval(doEncounter, huntSpeed);
    return () => clearInterval(interval);
  }, [autoHunt, isHunting, doEncounter, huntSpeed]);

  const startHunt = () => {
    setIsHunting(true);
    setShowShiny(false);
  };

  const stopHunt = () => {
    setIsHunting(false);
    setAutoHunt(false);
  };

  const resetHunt = () => {
    setEncounters(0);
    setShiniesFound(0);
    setLastShinyAt(null);
    setShowShiny(false);
    setIsHunting(false);
    setAutoHunt(false);
    setHistory([]);
  };

  const manualEncounter = () => {
    if (!isHunting) startHunt();
    doEncounter();
  };

  const probabilityAtCurrentCount = () => {
    // Probability of finding at least one shiny in N encounters
    // P = 1 - (1 - 1/odds)^N
    const p = 1 - Math.pow(1 - 1 / selectedMethod.odds, encounters);
    return (p * 100).toFixed(2);
  };

  const averageEncounters = selectedMethod.odds;
  const progress = Math.min(100, (encounters / averageEncounters) * 100);

  return (
    <div className="shiny-simulator">
      <div className="container">
        <h1 className="page-title">
          <Sparkles className="icon-inline" /> Shiny Simulator
        </h1>
        <p className="page-subtitle">Experience the thrill of shiny hunting!</p>

        <div className="simulator-grid">
          {/* Settings Panel */}
          <div className="settings-panel">
            <h2>
              <Target className="icon-inline" size={20} /> Hunt Settings
            </h2>

            <div className="setting-group">
              <PokemonSearchSelect
                value={selectedPokemonId}
                onChange={setSelectedPokemonId}
                placeholder="Select Target..."
                label="Target Pokémon"
              />
            </div>

            <div className="setting-group">
              <label>Hunting Method</label>
              <select
                value={selectedMethod.id}
                onChange={(e) => {
                  const method = HUNTING_METHODS.find(
                    (m) => m.id === e.target.value,
                  );
                  if (method) setSelectedMethod(method);
                }}
                className="method-select"
              >
                {HUNTING_METHODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (1/{m.odds})
                  </option>
                ))}
              </select>
              <p className="method-description">{selectedMethod.description}</p>
            </div>

            <div className="setting-group">
              <label>
                <Timer size={14} className="icon-inline" /> Hunt Speed (Auto)
              </label>
              <input
                type="range"
                min={10}
                max={500}
                value={huntSpeed}
                onChange={(e) => setHuntSpeed(Number(e.target.value))}
                className="speed-slider"
              />
              <span className="speed-value">{huntSpeed}ms per encounter</span>
            </div>

            <div className="odds-display">
              <div className="odds-info">
                <span className="odds-label">Base Odds:</span>
                <span className="odds-value">
                  1 / {selectedMethod.odds.toLocaleString()}
                </span>
              </div>
              <div className="odds-info">
                <span className="odds-label">Average Encounters:</span>
                <span className="odds-value">
                  {averageEncounters.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Pokemon Display */}
          <div className={`pokemon-display ${showShiny ? "shiny-found" : ""}`}>
            {selectedPokemon && (
              <>
                <div
                  className={`pokemon-sprite-container ${showShiny ? "celebrating" : isHunting ? "hunting" : ""}`}
                >
                  <img
                    src={selectedPokemon.sprite}
                    alt={selectedPokemon.name}
                    className={`pokemon-sprite ${showShiny ? "shiny" : ""}`}
                    style={
                      showShiny
                        ? {
                            filter:
                              "hue-rotate(180deg) saturate(1.5) brightness(1.2)",
                          }
                        : {}
                    }
                  />
                  {showShiny && (
                    <div className="shiny-sparkles">
                      {[...Array(12)].map((_, i) => (
                        <span
                          key={i}
                          className="sparkle"
                          style={{ animationDelay: `${i * 0.1}s` }}
                        >
                          <Sparkles size={16} />
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <h3 className="pokemon-name">{selectedPokemon.name}</h3>
                {showShiny && (
                  <div className="shiny-banner">
                    <span>
                      <PartyPopper size={24} /> SHINY FOUND!{" "}
                      <PartyPopper size={24} />
                    </span>
                    <span className="shiny-count">
                      After {lastShinyAt?.toLocaleString()} encounters!
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Stats Panel */}
          <div className="stats-panel">
            <h2>
              <BarChart3 className="icon-inline" size={20} /> Hunt Stats
            </h2>

            <div className="stat-row">
              <span className="stat-label">Encounters</span>
              <span className="stat-value encounters-value">
                {encounters.toLocaleString()}
              </span>
            </div>

            <div className="stat-row">
              <span className="stat-label">Shinies Found</span>
              <span className="stat-value shinies-value">{shiniesFound}</span>
            </div>

            <div className="stat-row">
              <span className="stat-label">Last Shiny At</span>
              <span className="stat-value">
                {lastShinyAt ? lastShinyAt.toLocaleString() : "—"}
              </span>
            </div>

            <div className="stat-row">
              <span className="stat-label">Probability So Far</span>
              <span className="stat-value probability-value">
                {probabilityAtCurrentCount()}%
              </span>
            </div>

            <div className="progress-section">
              <div className="progress-label">
                <span>Progress to Average</span>
                <span>{progress.toFixed(1)}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${progress}%`,
                    background:
                      progress >= 100
                        ? "linear-gradient(90deg, #ff5959, #ff6b6b)"
                        : "linear-gradient(90deg, #ffd700, #ffed4a)",
                  }}
                />
              </div>
              {progress >= 100 && (
                <p className="over-odds-message">
                  <AlertCircle size={16} className="icon-inline" /> Over odds!
                  Keep going!
                </p>
              )}
            </div>

            {history.length > 0 && (
              <div className="history-section">
                <h4>Shiny History</h4>
                <div className="history-list">
                  {history.map((enc, i) => (
                    <span key={i} className="history-item">
                      #{i + 1}: {enc.toLocaleString()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="controls">
          {!isHunting ? (
            <button className="btn btn-primary btn-large" onClick={startHunt}>
              <Search className="icon-inline" /> Start Hunt
            </button>
          ) : (
            <>
              <button className="btn btn-secondary" onClick={manualEncounter}>
                <MousePointerClick className="icon-inline" /> Manual Encounter
              </button>
              <button
                className={`btn ${autoHunt ? "btn-danger" : "btn-primary"}`}
                onClick={() => setAutoHunt(!autoHunt)}
              >
                {autoHunt ? (
                  <>
                    <Pause className="icon-inline" /> Pause Auto
                  </>
                ) : (
                  <>
                    <Play className="icon-inline" /> Auto Hunt
                  </>
                )}
              </button>
              <button className="btn btn-secondary" onClick={stopHunt}>
                <Square className="icon-inline" /> Stop
              </button>
            </>
          )}
          <button className="btn btn-danger" onClick={resetHunt}>
            <RotateCw className="icon-inline" /> Reset
          </button>
        </div>

        <div className="fun-facts">
          <h3>
            <Lightbulb className="icon-inline" /> Did You Know?
          </h3>
          <p>
            At 1/{selectedMethod.odds} odds, you have a{" "}
            <strong>{probabilityAtCurrentCount()}%</strong> chance of having
            found a shiny by now. The "average" is{" "}
            {averageEncounters.toLocaleString()} encounters, but some hunters go
            2-3x over odds!
          </p>
        </div>
      </div>
    </div>
  );
}
