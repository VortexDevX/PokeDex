import { Link } from "react-router-dom";
import type { PokemonListItem, PokemonType } from "../../types/pokemon";
import { TypeBadge } from "../TypeBadge/TypeBadge";
import "./PokemonCard.css";

interface PokemonCardProps {
  pokemon: PokemonListItem;
}

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const primaryType = pokemon.types[0];

  return (
    <Link
      to={`/pokemon/${pokemon.id}`}
      className="pokemon-card"
      data-type={primaryType}
    >
      <span className="pokemon-card-number">
        #{String(pokemon.id).padStart(4, "0")}
      </span>

      <div className="pokemon-card-sprite-wrapper">
        <div className="pokemon-card-glow" />
        <img
          src={pokemon.sprite}
          alt={pokemon.name}
          className="pokemon-card-sprite"
          loading="lazy"
        />
      </div>

      <h3 className="pokemon-card-name">{pokemon.name}</h3>

      <div className="pokemon-card-types">
        {pokemon.types.map((type: PokemonType) => (
          <TypeBadge key={type} type={type} size="sm" />
        ))}
      </div>
    </Link>
  );
}

// Skeleton loader component
export function PokemonCardSkeleton() {
  return (
    <div className="pokemon-card loading">
      <div className="pokemon-card-sprite-wrapper">
        <div className="pokemon-card-sprite" />
      </div>
      <div className="pokemon-card-name" />
      <div className="pokemon-card-types">
        <div className="type-skeleton" />
        <div className="type-skeleton" />
      </div>
    </div>
  );
}
