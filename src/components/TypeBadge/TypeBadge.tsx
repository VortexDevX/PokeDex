import type { PokemonType } from "../../types/pokemon";
import "./TypeBadge.css";

interface TypeBadgeProps {
  type: PokemonType;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
}

export function TypeBadge({ type, size = "sm", onClick }: TypeBadgeProps) {
  return (
    <span
      className={`type-badge type-${type} type-badge-${size}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {type}
    </span>
  );
}
