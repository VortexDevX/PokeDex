// Pokemon Types
export type PokemonType =
  | "normal"
  | "fire"
  | "water"
  | "electric"
  | "grass"
  | "ice"
  | "fighting"
  | "poison"
  | "ground"
  | "flying"
  | "psychic"
  | "bug"
  | "rock"
  | "ghost"
  | "dragon"
  | "dark"
  | "steel"
  | "fairy";

export interface Stats {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
  total?: number;
}

export interface Sprites {
  default: string;
  shiny?: string;
  officialArtwork?: string;
  officialArtworkShiny?: string;
  frontDefault?: string;
  backDefault?: string;
  frontShiny?: string;
  backShiny?: string;
}

export interface Ability {
  name: string;
  isHidden: boolean;
  slot: number;
}

export interface Evolution {
  id: number;
  name: string;
  sprite: string;
  condition?: string;
  trigger?: string;
  minLevel?: number;
  item?: string;
  timeOfDay?: string;
  happiness?: number;
  location?: string;
}

export interface EvolutionChain {
  id: number;
  chain: EvolutionNode;
}

export interface EvolutionNode {
  id: number;
  name: string;
  sprite: string;
  evolvesTo: EvolutionNode[];
  evolutionDetails?: {
    trigger: string;
    minLevel?: number;
    item?: string;
    timeOfDay?: string;
    minHappiness?: number;
    location?: string;
    heldItem?: string;
    knownMove?: string;
    knownMoveType?: string;
    partySpecies?: string;
    partyType?: string;
    tradeSpecies?: string;
  }[];
}

export interface Pokemon {
  id: number;
  name: string;
  types: PokemonType[];
  stats: Stats;
  abilities: Ability[];
  sprites: Sprites;
  height: number; // in decimeters
  weight: number; // in hectograms
  evolutionChainId?: number;
  generation: number;
  species: string;
  genderRate: number; // -1 for genderless, 0-8 for female ratio
  captureRate: number;
  baseHappiness: number;
  growthRate: string;
  eggGroups: string[];
  hatchCounter: number;
  evYields: Stats;
  forms: PokemonForm[];
  moves: {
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
  }[];
}

export interface PokemonForm {
  name: string;
  formName: string;
  isDefault: boolean;
  isMega: boolean;
  isGmax: boolean;
  sprites: Sprites;
}

export interface PokemonListItem {
  id: number;
  name: string;
  types: PokemonType[];
  sprite: string;
  generation: number;
}

export interface Generation {
  id: number;
  name: string;
  region: string;
  pokemonRange: { start: number; end: number };
}

export interface TypeEffectiveness {
  attacking: PokemonType;
  defending: PokemonType;
  multiplier: number; // 0, 0.5, 1, or 2
}

// Move Types
export type MoveCategory = "physical" | "special" | "status";

export interface Move {
  id: number;
  name: string;
  type: PokemonType;
  category: MoveCategory;
  power: number | null;
  accuracy: number | null;
  pp: number;
  priority: number;
  effectText: string;
  effectChance: number | null;
}

export interface PokemonMove {
  move: Move;
  learnMethod: "level-up" | "tm" | "hm" | "egg" | "tutor" | "machine";
  levelLearnedAt?: number;
}

// Filter/Search Types
export interface PokemonFilters {
  search: string;
  types: PokemonType[];
  generations: number[];
  sortBy: "id" | "name" | "total" | "hp" | "attack" | "defense" | "speed";
  sortOrder: "asc" | "desc";
}
