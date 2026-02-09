import { useState, useEffect, useMemo } from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";
import { getPokemon } from "../../services/pokeapi";
import type { Pokemon } from "../../types/pokemon";
import { TypeBadge } from "../../components/TypeBadge/TypeBadge";
import { PokemonSearchSelect } from "../../components/PokemonSearchSelect/PokemonSearchSelect";
import { Scale, BarChart3, Target, HelpCircle } from "lucide-react";
import "./Compare.css";

const COLORS = ["#ff3d5a", "#6366f1", "#22d3ee"];

export function Compare() {
  const [selectedIds, setSelectedIds] = useState<(number | null)[]>([
    null,
    null,
    null,
  ]);
  const [pokemonData, setPokemonData] = useState<(Pokemon | null)[]>([
    null,
    null,
    null,
  ]);

  // Load selected Pokemon data
  useEffect(() => {
    async function loadSelected() {
      const newData = await Promise.all(
        selectedIds.map(async (id) => {
          if (!id) return null;
          try {
            return await getPokemon(id);
          } catch {
            return null;
          }
        }),
      );
      setPokemonData(newData);
    }
    loadSelected();
  }, [selectedIds]);

  const handleSelect = (slotIndex: number, id: number | null) => {
    const newIds = [...selectedIds];
    newIds[slotIndex] = id;
    setSelectedIds(newIds);
  };

  // Get IDs to exclude from each selector (already selected elsewhere)
  const getExcludeIds = (slotIndex: number) => {
    return selectedIds
      .filter((id, i) => id !== null && i !== slotIndex)
      .map((id) => id as number);
  };

  // Prepare radar data
  const radarData = useMemo(() => {
    if (!pokemonData.some((p) => p)) return [];

    return [
      {
        stat: "HP",
        ...Object.fromEntries(
          pokemonData.map((p, i) => [`pokemon${i}`, p?.stats.hp || 0]),
        ),
      },
      {
        stat: "Attack",
        ...Object.fromEntries(
          pokemonData.map((p, i) => [`pokemon${i}`, p?.stats.attack || 0]),
        ),
      },
      {
        stat: "Defense",
        ...Object.fromEntries(
          pokemonData.map((p, i) => [`pokemon${i}`, p?.stats.defense || 0]),
        ),
      },
      {
        stat: "Sp. Atk",
        ...Object.fromEntries(
          pokemonData.map((p, i) => [
            `pokemon${i}`,
            p?.stats.specialAttack || 0,
          ]),
        ),
      },
      {
        stat: "Sp. Def",
        ...Object.fromEntries(
          pokemonData.map((p, i) => [
            `pokemon${i}`,
            p?.stats.specialDefense || 0,
          ]),
        ),
      },
      {
        stat: "Speed",
        ...Object.fromEntries(
          pokemonData.map((p, i) => [`pokemon${i}`, p?.stats.speed || 0]),
        ),
      },
    ];
  }, [pokemonData]);

  const stats = [
    "hp",
    "attack",
    "defense",
    "specialAttack",
    "specialDefense",
    "speed",
  ] as const;
  const statLabels = ["HP", "Attack", "Defense", "Sp. Atk", "Sp. Def", "Speed"];

  return (
    <div className="compare-page">
      <div className="container">
        <header className="compare-header">
          <h1 className="compare-title">
            <Scale size={28} />
            Compare Pokémon
          </h1>
          <p className="compare-subtitle">
            Select up to 3 Pokémon to compare their stats side by side
          </p>
        </header>

        <div className="compare-selectors">
          {[0, 1, 2].map((slotIndex) => {
            const pokemon = pokemonData[slotIndex];

            return (
              <div
                key={slotIndex}
                className={`compare-slot ${pokemon ? "filled" : ""}`}
                style={{ borderColor: pokemon ? COLORS[slotIndex] : undefined }}
              >
                {pokemon ? (
                  <div className="compare-slot-content">
                    <img
                      src={
                        pokemon.sprites.officialArtwork ||
                        pokemon.sprites.default
                      }
                      alt={pokemon.name}
                      className="compare-slot-sprite"
                    />
                    <h3 className="compare-slot-name">{pokemon.name}</h3>
                    <div className="compare-slot-types">
                      {pokemon.types.map((type) => (
                        <TypeBadge key={type} type={type} size="sm" />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="compare-slot-empty">
                    <div className="compare-slot-empty-icon">
                      <HelpCircle size={32} />
                    </div>
                    <p>Select Pokémon {slotIndex + 1}</p>
                  </div>
                )}

                <div className="compare-slot-selector">
                  <PokemonSearchSelect
                    value={selectedIds[slotIndex]}
                    onChange={(id) => handleSelect(slotIndex, id)}
                    placeholder={`Search Pokémon ${slotIndex + 1}...`}
                    excludeIds={getExcludeIds(slotIndex)}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {pokemonData.some((p) => p) && (
          <>
            <div className="compare-stats">
              <h2>
                <BarChart3 size={24} />
                Stats Comparison
              </h2>

              {stats.map((stat, statIndex) => {
                const values = pokemonData.map((p) => p?.stats[stat] || 0);
                const maxValue = Math.max(...values);

                return (
                  <div key={stat} className="stats-comparison-row">
                    <span className="stat-label">{statLabels[statIndex]}</span>
                    <div className="stat-bars">
                      {pokemonData.map((p, i) => {
                        if (!p)
                          return <div key={i} className="stat-bar-container" />;
                        const value = p.stats[stat];
                        const isWinner =
                          value === maxValue &&
                          values.filter((v) => v === maxValue).length === 1;

                        return (
                          <div key={i} className="stat-bar-container">
                            <div className="stat-bar-bg">
                              <div
                                className={`stat-bar-fill stat-bar-${i + 1} ${
                                  isWinner ? "stat-winner" : ""
                                }`}
                                style={{ width: `${(value / 255) * 100}%` }}
                              >
                                {value}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="radar-comparison">
              <h2>
                <Target size={24} />
                Radar Comparison
              </h2>

              <div className="radar-legend">
                {pokemonData.map(
                  (p, i) =>
                    p && (
                      <div key={i} className="radar-legend-item">
                        <div
                          className="radar-legend-color"
                          style={{ background: COLORS[i] }}
                        />
                        <span className="radar-legend-name">{p.name}</span>
                      </div>
                    ),
                )}
              </div>

              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis
                    dataKey="stat"
                    tick={{ fill: "#a0aec0", fontSize: 12 }}
                  />
                  {pokemonData.map(
                    (p, i) =>
                      p && (
                        <Radar
                          key={i}
                          name={p.name}
                          dataKey={`pokemon${i}`}
                          stroke={COLORS[i]}
                          fill={COLORS[i]}
                          fillOpacity={0.2}
                        />
                      ),
                  )}
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
