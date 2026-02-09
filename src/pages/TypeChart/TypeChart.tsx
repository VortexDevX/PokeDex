import { TYPE_CHART, TYPE_COLORS } from "../../services/pokeapi";
import type { PokemonType } from "../../types/pokemon";
import { Grid } from "lucide-react";
import "./TypeChart.css";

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

// Type abbreviations
const TYPE_ABBREV: Record<PokemonType, string> = {
  normal: "NOR",
  fire: "FIR",
  water: "WAT",
  electric: "ELE",
  grass: "GRA",
  ice: "ICE",
  fighting: "FIG",
  poison: "POI",
  ground: "GRO",
  flying: "FLY",
  psychic: "PSY",
  bug: "BUG",
  rock: "ROC",
  ghost: "GHO",
  dragon: "DRA",
  dark: "DAR",
  steel: "STE",
  fairy: "FAI",
};

export function TypeChart() {
  const getMultiplierClass = (multiplier: number): string => {
    if (multiplier === 0) return "multiplier-0";
    if (multiplier === 0.25) return "multiplier-0-25";
    if (multiplier === 0.5) return "multiplier-0-5";
    if (multiplier === 1) return "multiplier-1";
    if (multiplier === 2) return "multiplier-2";
    if (multiplier === 4) return "multiplier-4";
    return "multiplier-1";
  };

  const getMultiplierDisplay = (multiplier: number): string => {
    if (multiplier === 0) return "0";
    if (multiplier === 0.25) return "¼";
    if (multiplier === 0.5) return "½";
    if (multiplier === 1) return "";
    if (multiplier === 2) return "2";
    if (multiplier === 4) return "4";
    return String(multiplier);
  };

  return (
    <div className="type-chart-page">
      <div className="container">
        <header className="type-chart-header">
          <h1 className="type-chart-title">
            <Grid className="icon-inline" /> Type Effectiveness Chart
          </h1>
          <p className="type-chart-subtitle">
            See how each type performs against others. Rows are attacking types,
            columns are defending types.
          </p>
        </header>

        <div className="type-chart-wrapper">
          <table className="type-chart-table">
            <thead>
              <tr>
                <th>Attack ↓ / Defense →</th>
                {ALL_TYPES.map((type) => (
                  <th key={type}>
                    <div
                      className="type-header-badge"
                      style={{ background: TYPE_COLORS[type] }}
                      title={type}
                    >
                      {TYPE_ABBREV[type]}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ALL_TYPES.map((attackType) => (
                <tr key={attackType}>
                  <td>
                    <div className="type-row-header">
                      <div
                        className="type-header-badge"
                        style={{ background: TYPE_COLORS[attackType] }}
                      >
                        {TYPE_ABBREV[attackType]}
                      </div>
                      {attackType}
                    </div>
                  </td>
                  {ALL_TYPES.map((defendType) => {
                    const multiplier = TYPE_CHART[attackType][defendType];
                    return (
                      <td
                        key={defendType}
                        className={`multiplier-cell ${getMultiplierClass(
                          multiplier,
                        )}`}
                        title={`${attackType} → ${defendType}: ×${multiplier}`}
                      >
                        {getMultiplierDisplay(multiplier)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="chart-legend">
          <div className="legend-item">
            <div className="legend-color multiplier-4" />
            <span className="legend-text">×4 (Super Effective)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color multiplier-2" />
            <span className="legend-text">×2 (Super Effective)</span>
          </div>
          <div className="legend-item">
            <div
              className="legend-color multiplier-1"
              style={{ border: "1px solid var(--color-text-muted)" }}
            />
            <span className="legend-text">×1 (Normal)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color multiplier-0-5" />
            <span className="legend-text">×½ (Not Effective)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color multiplier-0-25" />
            <span className="legend-text">×¼ (Not Effective)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color multiplier-0" />
            <span className="legend-text">×0 (No Effect)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
