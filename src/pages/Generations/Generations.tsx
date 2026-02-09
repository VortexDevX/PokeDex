import { Link } from "react-router-dom";
import { GENERATIONS } from "../../services/pokeapi";
import { Globe, BarChart2, Hash } from "lucide-react";
import "./Generations.css";

// Starter Pokemon for each generation
const STARTERS: Record<number, number[]> = {
  1: [1, 4, 7], // Bulbasaur, Charmander, Squirtle
  2: [152, 155, 158], // Chikorita, Cyndaquil, Totodile
  3: [252, 255, 258], // Treecko, Torchic, Mudkip
  4: [387, 390, 393], // Turtwig, Chimchar, Piplup
  5: [495, 498, 501], // Snivy, Tepig, Oshawott
  6: [650, 653, 656], // Chespin, Fennekin, Froakie
  7: [722, 725, 728], // Rowlet, Litten, Popplio
  8: [810, 813, 816], // Grookey, Scorbunny, Sobble
  9: [906, 909, 912], // Sprigatito, Fuecoco, Quaxly
};

export function Generations() {
  return (
    <div className="generations-page">
      <div className="container">
        <header className="generations-header">
          <h1 className="generations-title">
            <Globe className="icon-inline" /> Generations
          </h1>
          <p className="generations-subtitle">
            Explore Pokémon by generation and discover the regions they inhabit
          </p>
        </header>

        <div className="generations-grid">
          {GENERATIONS.map((gen, index) => (
            <Link
              key={gen.id}
              to={`/?gen=${gen.id}`}
              className="generation-card"
              style={{ "--index": index } as React.CSSProperties}
            >
              <span className="generation-number">{gen.id}</span>
              <h2 className="generation-name">{gen.name}</h2>
              <p className="generation-region">{gen.region} Region</p>

              <div className="generation-info">
                <div className="generation-info-item">
                  <span>
                    <BarChart2 size={16} />
                  </span>
                  <span>
                    #{gen.pokemonRange.start} - #{gen.pokemonRange.end}
                  </span>
                </div>
                <div className="generation-info-item">
                  <span>
                    <Hash size={16} />
                  </span>
                  <span>
                    {gen.pokemonRange.end - gen.pokemonRange.start + 1} Pokémon
                  </span>
                </div>
              </div>

              <div className="generation-starters">
                {STARTERS[gen.id]?.map((id) => (
                  <div key={id} className="starter-sprite">
                    <img
                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`}
                      alt={`Starter #${id}`}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
