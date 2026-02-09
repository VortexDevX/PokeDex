import { useState, useMemo } from "react";
import { TypeBadge } from "../TypeBadge/TypeBadge";
import { getMove, type MoveDetail } from "../../services/api";
import type { PokemonType } from "../../types/pokemon";
import "./MovesTable.css";

interface MoveEntry {
  move: {
    name: string;
    url: string;
  };
  version_group_details: {
    level_learned_at: number;
    move_learn_method: {
      name: string;
    };
    version_group: {
      name: string;
    };
  }[];
}

interface MovesTableProps {
  moves: MoveEntry[];
  pokemonTypes: PokemonType[];
}

type TabType = "level-up" | "machine" | "egg" | "tutor";

export function MovesTable({ moves, pokemonTypes }: MovesTableProps) {
  const [activeTab, setActiveTab] = useState<TabType>("level-up");
  const [moveDetails, setMoveDetails] = useState<Record<string, MoveDetail>>(
    {}
  );

  // Filter moves by method
  const filteredMoves = useMemo(() => {
    return moves
      .filter((entry) =>
        entry.version_group_details.some(
          (d) => d.move_learn_method.name === activeTab
        )
      )
      .map((entry) => {
        const details = entry.version_group_details.find(
          (d) => d.move_learn_method.name === activeTab
        );
        return {
          name: entry.move.name,
          level: details?.level_learned_at || 0,
          url: entry.move.url,
          id: Number(entry.move.url.split("/").filter(Boolean).pop()),
        };
      })
      .sort((a, b) => a.level - b.level);
  }, [moves, activeTab]);

  // Fetch move details on hover/view
  // Note: ideally we'd batch fetch these from our backend, but for now we'll fetch on demand for the row
  const fetchMoveDetails = async (id: number) => {
    if (moveDetails[id]) return;
    try {
      const result = await getMove(id);
      if (result.success) {
        setMoveDetails((prev) => ({ ...prev, [id]: result.data }));
      }
    } catch (err) {
      console.error("Failed to fetch move:", err);
    }
  };

  return (
    <div className="moves-section">
      <div className="moves-header">
        <h2>Moves</h2>
      </div>

      <div className="moves-tabs">
        <div
          className={`move-tab ${activeTab === "level-up" ? "active" : ""}`}
          onClick={() => setActiveTab("level-up")}
        >
          Level Up
        </div>
        <div
          className={`move-tab ${activeTab === "machine" ? "active" : ""}`}
          onClick={() => setActiveTab("machine")}
        >
          TM / HM
        </div>
        <div
          className={`move-tab ${activeTab === "egg" ? "active" : ""}`}
          onClick={() => setActiveTab("egg")}
        >
          Egg
        </div>
        <div
          className={`move-tab ${activeTab === "tutor" ? "active" : ""}`}
          onClick={() => setActiveTab("tutor")}
        >
          Tutor
        </div>
      </div>

      <div className="moves-table-container">
        {filteredMoves.length > 0 ? (
          <table className="moves-table">
            <thead>
              <tr>
                {activeTab === "level-up" && <th>Level</th>}
                <th>Name</th>
                <th>Type</th>
                <th>Category</th>
                <th>Power</th>
                <th>Acc</th>
                <th>PP</th>
              </tr>
            </thead>
            <tbody>
              {filteredMoves.map((move) => {
                const details = moveDetails[move.id];
                const isStab =
                  details && pokemonTypes.includes(details.type as PokemonType);

                return (
                  <tr
                    key={move.name}
                    onMouseEnter={() => fetchMoveDetails(move.id)}
                  >
                    {activeTab === "level-up" && <td>{move.level}</td>}
                    <td className="move-name">
                      {move.name.replace(/-/g, " ")}
                    </td>
                    <td>
                      {details ? (
                        <TypeBadge
                          type={details.type as PokemonType}
                          size="sm"
                        />
                      ) : (
                        <span className="loading-dots">...</span>
                      )}
                    </td>
                    <td>
                      {details ? (
                        <span className="move-category">
                          {details.damage_class}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className={isStab ? "stab-bonus" : ""}>
                      {details?.power || "-"}
                    </td>
                    <td>{details?.accuracy || "-"}%</td>
                    <td>{details?.pp || "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="moves-empty">No moves found for this category.</div>
        )}
      </div>
    </div>
  );
}
