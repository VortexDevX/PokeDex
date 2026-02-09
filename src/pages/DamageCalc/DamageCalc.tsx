import { useState, useEffect, useMemo } from "react";
import { getPokemon } from "../../services/pokeapi";
import { TypeBadge } from "../../components/TypeBadge/TypeBadge";
import { PokemonSearchSelect } from "../../components/PokemonSearchSelect/PokemonSearchSelect";
import type { PokemonListItem, PokemonType } from "../../types/pokemon";
import {
  Swords,
  Shield,
  Target,
  BarChart3,
  Sun,
  CloudRain,
  Cloud,
} from "lucide-react";
import "./DamageCalc.css";

interface Move {
  name: string;
  type: PokemonType;
  power: number;
  category: "physical" | "special";
}

// Common competitive moves
const COMMON_MOVES: Move[] = [
  { name: "Thunderbolt", type: "electric", power: 90, category: "special" },
  { name: "Flamethrower", type: "fire", power: 90, category: "special" },
  { name: "Ice Beam", type: "ice", power: 90, category: "special" },
  { name: "Surf", type: "water", power: 90, category: "special" },
  { name: "Psychic", type: "psychic", power: 90, category: "special" },
  { name: "Earthquake", type: "ground", power: 100, category: "physical" },
  { name: "Close Combat", type: "fighting", power: 120, category: "physical" },
  { name: "Stone Edge", type: "rock", power: 100, category: "physical" },
  { name: "Iron Head", type: "steel", power: 80, category: "physical" },
  { name: "Dragon Claw", type: "dragon", power: 80, category: "physical" },
  { name: "Shadow Ball", type: "ghost", power: 80, category: "special" },
  { name: "Moonblast", type: "fairy", power: 95, category: "special" },
  { name: "X-Scissor", type: "bug", power: 80, category: "physical" },
  { name: "Brave Bird", type: "flying", power: 120, category: "physical" },
  { name: "Sludge Bomb", type: "poison", power: 90, category: "special" },
  { name: "Crunch", type: "dark", power: 80, category: "physical" },
  { name: "Energy Ball", type: "grass", power: 90, category: "special" },
  { name: "Body Slam", type: "normal", power: 85, category: "physical" },
];

// Type effectiveness chart (keeping existing logic but compacted for brevity if needed,
// but for now I'll include the full object or import it if I had it in a shared file.
// Since it was inline, I'll keep it inline or move to pokeapi.ts.
// It's huge. Let's assume I can keep it here for now to avoid breaking changes,
// or better, import `TYPE_CHART` from `pokeapi.ts` which I recall exists.)
import { TYPE_CHART } from "../../services/pokeapi";

export function DamageCalc() {
  // Attacker state
  const [attackerId, setAttackerId] = useState<number | null>(6); // Charizard default
  const [attacker, setAttacker] = useState<PokemonListItem | null>(null);
  const [attackerLevel, setAttackerLevel] = useState(50);
  const [attackerAttack, setAttackerAttack] = useState(84);
  const [attackerSpAttack, setAttackerSpAttack] = useState(109);

  // Defender state
  const [defenderId, setDefenderId] = useState<number | null>(25); // Pikachu default
  const [defender, setDefender] = useState<PokemonListItem | null>(null);
  const [defenderLevel, setDefenderLevel] = useState(50);
  const [defenderDefense, setDefenderDefense] = useState(40);
  const [defenderSpDefense, setDefenderSpDefense] = useState(50);
  const [defenderHP, setDefenderHP] = useState(35);

  // Move state
  const [selectedMove, setSelectedMove] = useState<Move>(COMMON_MOVES[1]); // Flamethrower
  const [stab, setStab] = useState(true);
  const [critical, setCritical] = useState(false);
  const [weather, setWeather] = useState<"none" | "sun" | "rain">("none");

  // Load Attacker Data
  useEffect(() => {
    async function loadAttacker() {
      if (!attackerId) {
        setAttacker(null);
        return;
      }
      try {
        const data = await getPokemon(attackerId);
        setAttacker({
          id: data.id,
          name: data.name,
          types: data.types,
          sprite: data.sprites.frontDefault || "",
          generation: 1, // dummy
        });
        // Auto-update stats (simple approximation)
        setAttackerAttack(data.stats.attack);
        setAttackerSpAttack(data.stats.specialAttack);
      } catch (err) {
        console.error("Failed to load attacker", err);
      }
    }
    loadAttacker();
  }, [attackerId]);

  // Load Defender Data
  useEffect(() => {
    async function loadDefender() {
      if (!defenderId) {
        setDefender(null);
        return;
      }
      try {
        const data = await getPokemon(defenderId);
        setDefender({
          id: data.id,
          name: data.name,
          types: data.types,
          sprite: data.sprites.frontDefault || "",
          generation: 1, // dummy
        });
        // Auto-update stats
        setDefenderDefense(data.stats.defense);
        setDefenderSpDefense(data.stats.specialDefense);
        setDefenderHP(data.stats.hp);
      } catch (err) {
        console.error("Failed to load defender", err);
      }
    }
    loadDefender();
  }, [defenderId]);

  // Calculate type effectiveness
  const typeEffectiveness = useMemo(() => {
    if (!defender) return 1;
    let effectiveness = 1;
    defender.types.forEach((type) => {
      effectiveness *= TYPE_CHART[selectedMove.type][type];
    });
    return effectiveness;
  }, [defender, selectedMove]);

  // Calculate damage
  const damageResult = useMemo(() => {
    if (!attacker || !defender)
      return { min: 0, max: 0, percent: { min: 0, max: 0 }, ko: "" };

    const isPhysical = selectedMove.category === "physical";
    const attackStat = isPhysical ? attackerAttack : attackerSpAttack;
    const defenseStat = isPhysical ? defenderDefense : defenderSpDefense;

    // Base damage formula
    let baseDamage = Math.floor(
      (((2 * attackerLevel) / 5 + 2) * selectedMove.power * attackStat) /
        defenseStat /
        50 +
        2,
    );

    // STAB bonus
    if (stab && attacker.types.includes(selectedMove.type)) {
      baseDamage = Math.floor(baseDamage * 1.5);
    }

    // Type effectiveness
    baseDamage = Math.floor(baseDamage * typeEffectiveness);

    // Critical hit
    if (critical) {
      baseDamage = Math.floor(baseDamage * 1.5);
    }

    // Weather
    if (weather === "sun" && selectedMove.type === "fire") {
      baseDamage = Math.floor(baseDamage * 1.5);
    } else if (weather === "sun" && selectedMove.type === "water") {
      baseDamage = Math.floor(baseDamage * 0.5);
    } else if (weather === "rain" && selectedMove.type === "water") {
      baseDamage = Math.floor(baseDamage * 1.5);
    } else if (weather === "rain" && selectedMove.type === "fire") {
      baseDamage = Math.floor(baseDamage * 0.5);
    }

    // Random factor (85-100%)
    const minDamage = Math.floor(baseDamage * 0.85);
    const maxDamage = baseDamage;

    // Calculate HP percentage
    // Estimated max HP at level 50
    const maxHP = Math.floor(
      (2 * defenderHP * defenderLevel) / 100 + defenderLevel + 10,
    );
    const minPercent = Math.min(100, Math.floor((minDamage / maxHP) * 100));
    const maxPercent = Math.min(100, Math.floor((maxDamage / maxHP) * 100));

    // KO analysis
    let ko = "";
    if (maxPercent >= 100) {
      ko = "Guaranteed OHKO!";
    } else if (minPercent >= 100) {
      ko = "OHKO (with high roll)";
    } else if (maxPercent >= 50) {
      ko = "2HKO possible";
    } else if (maxPercent >= 33) {
      ko = "3HKO possible";
    } else {
      ko = "4+ hits to KO";
    }

    return {
      min: minDamage,
      max: maxDamage,
      percent: { min: minPercent, max: maxPercent },
      ko,
    };
  }, [
    attacker,
    defender,
    selectedMove,
    attackerAttack,
    attackerSpAttack,
    defenderDefense,
    defenderSpDefense,
    defenderHP,
    attackerLevel,
    defenderLevel,
    stab,
    critical,
    weather,
    typeEffectiveness,
  ]);

  return (
    <div className="damage-calc">
      <div className="container">
        <h1 className="page-title">
          <Swords size={32} /> Damage Calculator
        </h1>
        <p className="page-subtitle">Calculate move damage between Pokémon</p>

        <div className="calc-grid">
          {/* Attacker Section */}
          <div className="calc-card attacker-card">
            <h2>
              <Swords size={20} /> Attacker
            </h2>
            <div className="pokemon-selector">
              <PokemonSearchSelect
                value={attackerId}
                onChange={setAttackerId}
                placeholder="Search Attacker..."
                label="Select Pokémon"
              />
              {attacker && (
                <div className="pokemon-preview">
                  <img src={attacker.sprite} alt={attacker.name} />
                  <div className="pokemon-types">
                    {attacker.types.map((t) => (
                      <TypeBadge key={t} type={t} size="sm" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="stat-inputs">
              <div className="stat-input">
                <label>Level</label>
                <input
                  type="number"
                  value={attackerLevel}
                  onChange={(e) => setAttackerLevel(Number(e.target.value))}
                  min={1}
                  max={100}
                />
              </div>
              <div className="stat-input">
                <label>Attack</label>
                <input
                  type="number"
                  value={attackerAttack}
                  onChange={(e) => setAttackerAttack(Number(e.target.value))}
                  min={1}
                />
              </div>
              <div className="stat-input">
                <label>Sp. Attack</label>
                <input
                  type="number"
                  value={attackerSpAttack}
                  onChange={(e) => setAttackerSpAttack(Number(e.target.value))}
                  min={1}
                />
              </div>
            </div>
          </div>

          {/* Move Section */}
          <div className="calc-card move-card">
            <h2>
              <Target size={20} /> Move
            </h2>
            <select
              value={selectedMove.name}
              onChange={(e) => {
                const move = COMMON_MOVES.find(
                  (m) => m.name === e.target.value,
                );
                if (move) setSelectedMove(move);
              }}
              className="move-select"
            >
              {COMMON_MOVES.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.name} ({m.type}) - {m.power} BP
                </option>
              ))}
            </select>

            <div className="move-info">
              <TypeBadge type={selectedMove.type} size="md" />
              <span className="move-power">
                {selectedMove.power} Base Power
              </span>
              <span className="move-category">{selectedMove.category}</span>
            </div>

            <div className="modifiers">
              <label className="modifier-toggle">
                <input
                  type="checkbox"
                  checked={stab}
                  onChange={(e) => setStab(e.target.checked)}
                />
                <span>STAB (1.5x)</span>
              </label>
              <label className="modifier-toggle">
                <input
                  type="checkbox"
                  checked={critical}
                  onChange={(e) => setCritical(e.target.checked)}
                />
                <span>Critical Hit (1.5x)</span>
              </label>
            </div>

            <div className="weather-select">
              <label>Weather:</label>
              <div className="weather-options">
                <button
                  className={`weather-btn ${weather === "none" ? "active" : ""}`}
                  onClick={() => setWeather("none")}
                  title="Clear"
                >
                  <Cloud size={20} />
                </button>
                <button
                  className={`weather-btn ${weather === "sun" ? "active" : ""}`}
                  onClick={() => setWeather("sun")}
                  title="Harsh Sunlight"
                >
                  <Sun size={20} />
                </button>
                <button
                  className={`weather-btn ${weather === "rain" ? "active" : ""}`}
                  onClick={() => setWeather("rain")}
                  title="Rain"
                >
                  <CloudRain size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Defender Section */}
          <div className="calc-card defender-card">
            <h2>
              <Shield size={20} /> Defender
            </h2>
            <div className="pokemon-selector">
              <PokemonSearchSelect
                value={defenderId}
                onChange={setDefenderId}
                placeholder="Search Defender..."
                label="Select Pokémon"
              />
              {defender && (
                <div className="pokemon-preview">
                  <img src={defender.sprite} alt={defender.name} />
                  <div className="pokemon-types">
                    {defender.types.map((t) => (
                      <TypeBadge key={t} type={t} size="sm" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="stat-inputs">
              <div className="stat-input">
                <label>Level</label>
                <input
                  type="number"
                  value={defenderLevel}
                  onChange={(e) => setDefenderLevel(Number(e.target.value))}
                  min={1}
                  max={100}
                />
              </div>
              <div className="stat-input">
                <label>Defense</label>
                <input
                  type="number"
                  value={defenderDefense}
                  onChange={(e) => setDefenderDefense(Number(e.target.value))}
                  min={1}
                />
              </div>
              <div className="stat-input">
                <label>Sp. Defense</label>
                <input
                  type="number"
                  value={defenderSpDefense}
                  onChange={(e) => setDefenderSpDefense(Number(e.target.value))}
                  min={1}
                />
              </div>
              <div className="stat-input">
                <label>Base HP</label>
                <input
                  type="number"
                  value={defenderHP}
                  onChange={(e) => setDefenderHP(Number(e.target.value))}
                  min={1}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="results-card">
          <h2>
            <BarChart3 size={24} /> Damage Result
          </h2>

          <div className="effectiveness-display">
            <span>Type Effectiveness:</span>
            <span
              className={`effectiveness-value ${
                typeEffectiveness > 1
                  ? "super-effective"
                  : typeEffectiveness < 1
                    ? "not-effective"
                    : typeEffectiveness === 0
                      ? "immune"
                      : ""
              }`}
            >
              {typeEffectiveness === 0
                ? "Immune!"
                : typeEffectiveness > 1
                  ? `Super Effective (${typeEffectiveness}x)`
                  : typeEffectiveness < 1
                    ? `Not Very Effective (${typeEffectiveness}x)`
                    : "Normal (1x)"}
            </span>
          </div>

          <div className="damage-display">
            <div className="damage-range">
              <span className="damage-label">Damage Range:</span>
              <span className="damage-value">
                {damageResult.min} - {damageResult.max}
              </span>
            </div>
            <div className="damage-percent">
              <span className="damage-label">HP Percentage:</span>
              <span className="damage-value">
                {damageResult.percent.min}% - {damageResult.percent.max}%
              </span>
            </div>
          </div>

          <div className="ko-analysis">
            <span
              className={`ko-result ${damageResult.ko.includes("OHKO") ? "ohko" : ""}`}
            >
              {damageResult.ko}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
