import { useState, useEffect, useMemo } from "react";
import { type PokemonType } from "../../types/pokemon";
import { TypeBadge } from "../../components/TypeBadge/TypeBadge";
import { PokemonSearchSelect } from "../../components/PokemonSearchSelect/PokemonSearchSelect";
import { getPokemon } from "../../services/pokeapi";
import { Users, Save, Trash2, X, Download, Upload, Swords } from "lucide-react";
import "./TeamBuilder.css";

interface TeamMember {
  pokemonId: number;
  name: string;
  sprite: string;
  types: string[];
}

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

export function TeamBuilder() {
  const [teamName, setTeamName] = useState("My Team");
  const [team, setTeam] = useState<(TeamMember | null)[]>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const [savedTeams, setSavedTeams] = useState<
    { name: string; members: TeamMember[] }[]
  >([]);

  // Load saved teams
  useEffect(() => {
    const saved = localStorage.getItem("pokedex_saved_teams");
    if (saved) {
      setSavedTeams(JSON.parse(saved));
    }
  }, []);

  // Calculate type coverage
  const typeCoverage = useMemo(() => {
    const coverage: Record<string, number> = {};
    team.forEach((member) => {
      if (member) {
        member.types.forEach((type) => {
          coverage[type] = (coverage[type] || 0) + 1;
        });
      }
    });
    return coverage;
  }, [team]);

  const handleSlotChange = async (index: number, id: number | null) => {
    const newTeam = [...team];

    if (id === null) {
      newTeam[index] = null;
      setTeam(newTeam);
      return;
    }

    try {
      // We need to fetch the Pokemon to get its details
      const data = await getPokemon(id);
      newTeam[index] = {
        pokemonId: data.id,
        name: data.name,
        sprite: data.sprites.frontDefault || "",
        types: data.types,
      };
      setTeam(newTeam);
    } catch (err) {
      console.error("Failed to add pokemon", err);
    }
  };

  const clearTeam = () => {
    setTeam([null, null, null, null, null, null]);
  };

  const saveTeam = () => {
    const members = team.filter((m): m is TeamMember => m !== null);
    if (members.length === 0) return;

    const newTeam = { name: teamName, members };
    const updated = [...savedTeams, newTeam];
    setSavedTeams(updated);
    localStorage.setItem("pokedex_saved_teams", JSON.stringify(updated));

    // Optional: clear after save? Or keep? Let's keep for editing.
    alert("Team saved!");
  };

  const loadTeam = (savedTeam: { name: string; members: TeamMember[] }) => {
    setTeamName(savedTeam.name);
    const newTeam: (TeamMember | null)[] = [...savedTeam.members];
    while (newTeam.length < 6) newTeam.push(null);
    setTeam(newTeam);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteSavedTeam = (index: number) => {
    if (!confirm("Are you sure you want to delete this team?")) return;
    const updated = savedTeams.filter((_, i) => i !== index);
    setSavedTeams(updated);
    localStorage.setItem("pokedex_saved_teams", JSON.stringify(updated));
  };

  return (
    <div className="team-builder">
      <div className="container">
        <header className="team-builder-header">
          <h1 className="team-builder-title">
            <Users size={32} />
            Team Builder
          </h1>
          <p className="team-builder-subtitle">
            Plan your ultimate team of 6 Pokémon
          </p>
        </header>

        {/* Team Editing Section */}
        <div className="team-builder-content">
          <div className="team-editor">
            <div className="team-toolbar">
              <input
                type="text"
                className="team-name-input"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Team Name"
              />
              <div className="team-actions">
                <button className="action-btn save-btn" onClick={saveTeam}>
                  <Save size={18} /> Save
                </button>
                <button className="action-btn clear-btn" onClick={clearTeam}>
                  <Trash2 size={18} /> Clear
                </button>
              </div>
            </div>

            <div className="team-grid">
              {team.map((member, index) => (
                <div
                  key={index}
                  className={`team-slot-card ${member ? "filled" : "empty"}`}
                >
                  {member ? (
                    <>
                      <button
                        className="slot-remove-btn"
                        onClick={() => handleSlotChange(index, null)}
                      >
                        <X size={16} />
                      </button>
                      <img
                        src={member.sprite}
                        alt={member.name}
                        className="slot-sprite"
                      />
                      <div className="slot-info">
                        <span className="slot-name">{member.name}</span>
                        <div className="slot-types">
                          {member.types.map((t) => (
                            <TypeBadge
                              key={t}
                              type={t as PokemonType}
                              size="sm"
                            />
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="slot-placeholder">
                      <div className="slot-icon-wrapper">
                        {/* We can use PokemonSearchSelect here but customized */}
                        <div className="slot-search-container">
                          <PokemonSearchSelect
                            value={null}
                            onChange={(id) => handleSlotChange(index, id)}
                            placeholder={`Add Pokémon...`}
                            // Exclude already selected? Maybe not, duplicates allowed?
                            // Usually unique species clause exists in competitive, but casual allows dupes.
                            // Let's exclude IDs already in team to prevent confusion or duplicates if desired.
                            excludeIds={
                              team
                                .map((m) => m?.pokemonId)
                                .filter(Boolean) as number[]
                            }
                            label={`Slot ${index + 1}`}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Type Coverage Analysis */}
          <div className="team-analysis">
            <h3>
              <Swords size={20} /> Type Coverage
            </h3>
            <div className="coverage-grid">
              {ALL_TYPES.map((type) => {
                const count = typeCoverage[type] || 0;
                return (
                  <div
                    key={type}
                    className={`coverage-item ${count > 0 ? "active" : ""}`}
                  >
                    <TypeBadge type={type} size="sm" />
                    <span className="coverage-count">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Saved Teams */}
        {savedTeams.length > 0 && (
          <div className="saved-teams-section">
            <h2>
              <Download size={24} /> Saved Teams
            </h2>
            <div className="saved-teams-list">
              {savedTeams.map((saved, idx) => (
                <div key={idx} className="saved-team-item">
                  <div className="saved-team-info">
                    <h3>{saved.name}</h3>
                    <div className="saved-team-preview">
                      {saved.members.map((m, i) => (
                        <img
                          key={i}
                          src={m.sprite}
                          alt={m.name}
                          title={m.name}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="saved-team-controls">
                    <button onClick={() => loadTeam(saved)} title="Load Team">
                      <Upload size={18} />
                    </button>
                    <button
                      onClick={() => deleteSavedTeam(idx)}
                      className="delete-btn"
                      title="Delete Team"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
