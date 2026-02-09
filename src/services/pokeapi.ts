import type {
  Pokemon,
  PokemonListItem,
  PokemonType,
  Stats,
  Ability,
  Sprites,
  EvolutionChain,
  EvolutionNode,
} from "../types/pokemon";

const API_BASE = "https://pokeapi.co/api/v2";

// Cache for API responses
const cache = new Map<string, unknown>();

async function fetchWithCache<T>(url: string): Promise<T> {
  if (cache.has(url)) {
    return cache.get(url) as T;
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  const data = await response.json();
  cache.set(url, data);
  return data as T;
}

// Get generation from Pokemon ID
function getGenerationFromId(id: number): number {
  if (id <= 151) return 1;
  if (id <= 251) return 2;
  if (id <= 386) return 3;
  if (id <= 493) return 4;
  if (id <= 649) return 5;
  if (id <= 721) return 6;
  if (id <= 809) return 7;
  if (id <= 905) return 8;
  return 9;
}

// Transform raw API response to our Pokemon type
function transformPokemon(
  raw: RawPokemon,
  speciesData?: RawPokemonSpecies,
): Pokemon {
  const stats: Stats = {
    hp: raw.stats.find((s) => s.stat.name === "hp")?.base_stat ?? 0,
    attack: raw.stats.find((s) => s.stat.name === "attack")?.base_stat ?? 0,
    defense: raw.stats.find((s) => s.stat.name === "defense")?.base_stat ?? 0,
    specialAttack:
      raw.stats.find((s) => s.stat.name === "special-attack")?.base_stat ?? 0,
    specialDefense:
      raw.stats.find((s) => s.stat.name === "special-defense")?.base_stat ?? 0,
    speed: raw.stats.find((s) => s.stat.name === "speed")?.base_stat ?? 0,
  };
  stats.total =
    stats.hp +
    stats.attack +
    stats.defense +
    stats.specialAttack +
    stats.specialDefense +
    stats.speed;

  // Extract EV yields (effort values)
  const evYields: Stats = {
    hp: raw.stats.find((s) => s.stat.name === "hp")?.effort ?? 0,
    attack: raw.stats.find((s) => s.stat.name === "attack")?.effort ?? 0,
    defense: raw.stats.find((s) => s.stat.name === "defense")?.effort ?? 0,
    specialAttack:
      raw.stats.find((s) => s.stat.name === "special-attack")?.effort ?? 0,
    specialDefense:
      raw.stats.find((s) => s.stat.name === "special-defense")?.effort ?? 0,
    speed: raw.stats.find((s) => s.stat.name === "speed")?.effort ?? 0,
  };

  const sprites: Sprites = {
    default: raw.sprites.front_default ?? "",
    shiny: raw.sprites.front_shiny ?? undefined,
    frontDefault: raw.sprites.front_default ?? undefined,
    backDefault: raw.sprites.back_default ?? undefined,
    frontShiny: raw.sprites.front_shiny ?? undefined,
    backShiny: raw.sprites.back_shiny ?? undefined,
    officialArtwork:
      raw.sprites.other?.["official-artwork"]?.front_default ?? undefined,
    officialArtworkShiny:
      raw.sprites.other?.["official-artwork"]?.front_shiny ?? undefined,
  };

  const abilities: Ability[] = raw.abilities.map((a) => ({
    name: a.ability.name.replace(/-/g, " "),
    isHidden: a.is_hidden,
    slot: a.slot,
  }));

  const evolutionChainId = speciesData?.evolution_chain?.url
    ? parseInt(
        speciesData.evolution_chain.url.split("/").filter(Boolean).pop() ?? "0",
      )
    : undefined;

  return {
    id: raw.id,
    name: raw.name.replace(/-/g, " "),
    types: raw.types.map((t) => t.type.name as PokemonType),
    stats,
    abilities,
    sprites,
    height: raw.height,
    weight: raw.weight,
    evolutionChainId,
    generation: speciesData
      ? parseInt(
          speciesData.generation.url.split("/").filter(Boolean).pop() ?? "1",
        )
      : getGenerationFromId(raw.id),
    species:
      speciesData?.genera.find((g) => g.language.name === "en")?.genus ?? "",
    genderRate: speciesData?.gender_rate ?? -1,
    captureRate: speciesData?.capture_rate ?? 0,
    baseHappiness: speciesData?.base_happiness ?? 0,
    growthRate: speciesData?.growth_rate?.name ?? "medium",
    eggGroups: speciesData?.egg_groups?.map((g) => g.name) ?? [],
    hatchCounter: speciesData?.hatch_counter ?? 0,
    evYields,
    forms: [],
    moves: raw.moves,
  };
}

// Fetch single Pokemon by ID or name
export async function getPokemon(idOrName: number | string): Promise<Pokemon> {
  const raw = await fetchWithCache<RawPokemon>(
    `${API_BASE}/pokemon/${idOrName}`,
  );

  // Also fetch species data for additional info
  let speciesData: RawPokemonSpecies | undefined;
  try {
    speciesData = await fetchWithCache<RawPokemonSpecies>(
      `${API_BASE}/pokemon-species/${raw.id}`,
    );
  } catch {
    // Species data might not exist for some forms
  }

  // Fetch forms data if available
  const forms: import("../types/pokemon").PokemonForm[] = [];
  if (speciesData?.varieties && speciesData.varieties.length > 1) {
    for (const variety of speciesData.varieties) {
      try {
        const formRaw = await fetchWithCache<RawPokemon>(variety.pokemon.url);
        forms.push({
          name: formRaw.name,
          formName:
            variety.pokemon.name
              .replace(`${raw.name}-`, "")
              .replace(/-/g, " ") || "Default",
          isDefault: variety.is_default,
          isMega: formRaw.name.includes("-mega"),
          isGmax: formRaw.name.includes("-gmax"),
          sprites: {
            default: formRaw.sprites.front_default ?? "",
            shiny: formRaw.sprites.front_shiny ?? undefined,
            officialArtwork:
              formRaw.sprites.other?.["official-artwork"]?.front_default ??
              undefined,
            officialArtworkShiny:
              formRaw.sprites.other?.["official-artwork"]?.front_shiny ??
              undefined,
          },
        });
      } catch {
        // Skip forms that fail to load
      }
    }
  }

  const pokemon = transformPokemon(raw, speciesData);
  pokemon.forms = forms;
  return pokemon;
}

// Fetch a specific Pokemon form
export async function getPokemonForm(formName: string): Promise<Pokemon> {
  return getPokemon(formName);
}

// Fetch Pokemon list for the home page
export async function getPokemonList(
  limit = 151,
  offset = 0,
): Promise<PokemonListItem[]> {
  const listData = await fetchWithCache<{
    results: { name: string; url: string }[];
  }>(`${API_BASE}/pokemon?limit=${limit}&offset=${offset}`);

  // Fetch details for each Pokemon in parallel
  // Fetch details for each Pokemon in batches to avoid overwhelming the browser/API
  const pokemonDetails: PokemonListItem[] = [];
  const BATCH_SIZE = 10; // Process 10 requests at a time

  for (let i = 0; i < listData.results.length; i += BATCH_SIZE) {
    const batch = listData.results.slice(i, i + BATCH_SIZE);

    // Add a small delay between batches to be nice to the API
    if (i > 0) await new Promise((resolve) => setTimeout(resolve, 50));

    const batchResults = await Promise.all(
      batch.map(async (item) => {
        const id = parseInt(item.url.split("/").filter(Boolean).pop() ?? "0");
        try {
          const raw = await fetchWithCache<RawPokemon>(
            `${API_BASE}/pokemon/${id}`,
          );
          return {
            id: raw.id,
            name: raw.name.replace(/-/g, " "),
            types: raw.types.map((t) => t.type.name as PokemonType),
            sprite: raw.sprites.front_default ?? "",
            generation: getGenerationFromId(raw.id),
          };
        } catch (error) {
          console.error(`Failed to fetch details for Pokemon ${id}`, error);
          // Return a placeholder or null, but here we'll just try to return minimal info
          return {
            id,
            name: item.name.replace(/-/g, " "),
            types: ["normal"] as PokemonType[], // Fallback
            sprite: "",
            generation: getGenerationFromId(id),
          };
        }
      }),
    );
    pokemonDetails.push(...batchResults);
  }

  return pokemonDetails;
}

// Fetch paginated Pokemon for infinite scroll / pagination
export async function getPokemonPage(
  page: number = 1,
  pageSize: number = 24,
): Promise<{ pokemon: PokemonListItem[]; total: number; hasMore: boolean }> {
  const offset = (page - 1) * pageSize;
  const total = 1025; // Total Pokemon count (Gen 1-9)

  const pokemon = await getPokemonList(pageSize, offset);

  return {
    pokemon,
    total,
    hasMore: offset + pageSize < total,
  };
}

// Fetch all Pokemon (optimized lightweight version for search)
// This fetches just the list and constructs the basic data needed for search/select
// without making 1000+ API calls for details.
export async function getAllPokemon(
  onProgress?: (progress: number) => void,
): Promise<PokemonListItem[]> {
  const limit = 2000; // Fetch all in one go (API supports this)

  if (onProgress) onProgress(10);

  const response = await fetch(`${API_BASE}/pokemon?limit=${limit}&offset=0`);
  const data = await response.json();

  if (onProgress) onProgress(50);

  const list: PokemonListItem[] = data.results.map((item: any) => {
    const id = parseInt(item.url.split("/").filter(Boolean).pop() ?? "0");
    return {
      id,
      name: item.name.replace(/-/g, " "),
      types: [], // Types not needed for search index (can be fetched later if needed)
      // Standardize sprite URL construction to avoid fetching details
      sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
      generation: getGenerationFromId(id),
    };
  });

  // Filter out non-main forms if needed, but for now we keep them
  // We filter to ensure we have valid IDs up to the known limit if desired, or just all
  const validList = list.filter((p: PokemonListItem) => p.id <= 1025); // Limit to Gen 9 core

  if (onProgress) onProgress(100);

  return validList;
}

// Fetch evolution chain
export async function getEvolutionChain(
  chainId: number,
): Promise<EvolutionChain> {
  const raw = await fetchWithCache<RawEvolutionChain>(
    `${API_BASE}/evolution-chain/${chainId}`,
  );

  function transformChainNode(node: RawEvolutionChainNode): EvolutionNode {
    const id = parseInt(
      node.species.url.split("/").filter(Boolean).pop() ?? "0",
    );

    return {
      id,
      name: node.species.name.replace(/-/g, " "),
      sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
      evolvesTo: node.evolves_to.map(transformChainNode),
      evolutionDetails: node.evolution_details.map((detail) => ({
        trigger: detail.trigger.name,
        minLevel: detail.min_level ?? undefined,
        item: detail.item?.name ?? undefined,
        timeOfDay: detail.time_of_day || undefined,
        minHappiness: detail.min_happiness ?? undefined,
        location: detail.location?.name ?? undefined,
        heldItem: detail.held_item?.name ?? undefined,
        knownMove: detail.known_move?.name ?? undefined,
        knownMoveType: detail.known_move_type?.name ?? undefined,
        partySpecies: detail.party_species?.name ?? undefined,
        partyType: detail.party_type?.name ?? undefined,
        tradeSpecies: detail.trade_species?.name ?? undefined,
      })),
    };
  }

  return {
    id: raw.id,
    chain: transformChainNode(raw.chain),
  };
}

// Type effectiveness data
export const TYPE_CHART: Record<PokemonType, Record<PokemonType, number>> = {
  normal: {
    normal: 1,
    fire: 1,
    water: 1,
    electric: 1,
    grass: 1,
    ice: 1,
    fighting: 1,
    poison: 1,
    ground: 1,
    flying: 1,
    psychic: 1,
    bug: 1,
    rock: 0.5,
    ghost: 0,
    dragon: 1,
    dark: 1,
    steel: 0.5,
    fairy: 1,
  },
  fire: {
    normal: 1,
    fire: 0.5,
    water: 0.5,
    electric: 1,
    grass: 2,
    ice: 2,
    fighting: 1,
    poison: 1,
    ground: 1,
    flying: 1,
    psychic: 1,
    bug: 2,
    rock: 0.5,
    ghost: 1,
    dragon: 0.5,
    dark: 1,
    steel: 2,
    fairy: 1,
  },
  water: {
    normal: 1,
    fire: 2,
    water: 0.5,
    electric: 1,
    grass: 0.5,
    ice: 1,
    fighting: 1,
    poison: 1,
    ground: 2,
    flying: 1,
    psychic: 1,
    bug: 1,
    rock: 2,
    ghost: 1,
    dragon: 0.5,
    dark: 1,
    steel: 1,
    fairy: 1,
  },
  electric: {
    normal: 1,
    fire: 1,
    water: 2,
    electric: 0.5,
    grass: 0.5,
    ice: 1,
    fighting: 1,
    poison: 1,
    ground: 0,
    flying: 2,
    psychic: 1,
    bug: 1,
    rock: 1,
    ghost: 1,
    dragon: 0.5,
    dark: 1,
    steel: 1,
    fairy: 1,
  },
  grass: {
    normal: 1,
    fire: 0.5,
    water: 2,
    electric: 1,
    grass: 0.5,
    ice: 1,
    fighting: 1,
    poison: 0.5,
    ground: 2,
    flying: 0.5,
    psychic: 1,
    bug: 0.5,
    rock: 2,
    ghost: 1,
    dragon: 0.5,
    dark: 1,
    steel: 0.5,
    fairy: 1,
  },
  ice: {
    normal: 1,
    fire: 0.5,
    water: 0.5,
    electric: 1,
    grass: 2,
    ice: 0.5,
    fighting: 1,
    poison: 1,
    ground: 2,
    flying: 2,
    psychic: 1,
    bug: 1,
    rock: 1,
    ghost: 1,
    dragon: 2,
    dark: 1,
    steel: 0.5,
    fairy: 1,
  },
  fighting: {
    normal: 2,
    fire: 1,
    water: 1,
    electric: 1,
    grass: 1,
    ice: 2,
    fighting: 1,
    poison: 0.5,
    ground: 1,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    rock: 2,
    ghost: 0,
    dragon: 1,
    dark: 2,
    steel: 2,
    fairy: 0.5,
  },
  poison: {
    normal: 1,
    fire: 1,
    water: 1,
    electric: 1,
    grass: 2,
    ice: 1,
    fighting: 1,
    poison: 0.5,
    ground: 0.5,
    flying: 1,
    psychic: 1,
    bug: 1,
    rock: 0.5,
    ghost: 0.5,
    dragon: 1,
    dark: 1,
    steel: 0,
    fairy: 2,
  },
  ground: {
    normal: 1,
    fire: 2,
    water: 1,
    electric: 2,
    grass: 0.5,
    ice: 1,
    fighting: 1,
    poison: 2,
    ground: 1,
    flying: 0,
    psychic: 1,
    bug: 0.5,
    rock: 2,
    ghost: 1,
    dragon: 1,
    dark: 1,
    steel: 2,
    fairy: 1,
  },
  flying: {
    normal: 1,
    fire: 1,
    water: 1,
    electric: 0.5,
    grass: 2,
    ice: 1,
    fighting: 2,
    poison: 1,
    ground: 1,
    flying: 1,
    psychic: 1,
    bug: 2,
    rock: 0.5,
    ghost: 1,
    dragon: 1,
    dark: 1,
    steel: 0.5,
    fairy: 1,
  },
  psychic: {
    normal: 1,
    fire: 1,
    water: 1,
    electric: 1,
    grass: 1,
    ice: 1,
    fighting: 2,
    poison: 2,
    ground: 1,
    flying: 1,
    psychic: 0.5,
    bug: 1,
    rock: 1,
    ghost: 1,
    dragon: 1,
    dark: 0,
    steel: 0.5,
    fairy: 1,
  },
  bug: {
    normal: 1,
    fire: 0.5,
    water: 1,
    electric: 1,
    grass: 2,
    ice: 1,
    fighting: 0.5,
    poison: 0.5,
    ground: 1,
    flying: 0.5,
    psychic: 2,
    bug: 1,
    rock: 1,
    ghost: 0.5,
    dragon: 1,
    dark: 2,
    steel: 0.5,
    fairy: 0.5,
  },
  rock: {
    normal: 1,
    fire: 2,
    water: 1,
    electric: 1,
    grass: 1,
    ice: 2,
    fighting: 0.5,
    poison: 1,
    ground: 0.5,
    flying: 2,
    psychic: 1,
    bug: 2,
    rock: 1,
    ghost: 1,
    dragon: 1,
    dark: 1,
    steel: 0.5,
    fairy: 1,
  },
  ghost: {
    normal: 0,
    fire: 1,
    water: 1,
    electric: 1,
    grass: 1,
    ice: 1,
    fighting: 1,
    poison: 1,
    ground: 1,
    flying: 1,
    psychic: 2,
    bug: 1,
    rock: 1,
    ghost: 2,
    dragon: 1,
    dark: 0.5,
    steel: 1,
    fairy: 1,
  },
  dragon: {
    normal: 1,
    fire: 1,
    water: 1,
    electric: 1,
    grass: 1,
    ice: 1,
    fighting: 1,
    poison: 1,
    ground: 1,
    flying: 1,
    psychic: 1,
    bug: 1,
    rock: 1,
    ghost: 1,
    dragon: 2,
    dark: 1,
    steel: 0.5,
    fairy: 0,
  },
  dark: {
    normal: 1,
    fire: 1,
    water: 1,
    electric: 1,
    grass: 1,
    ice: 1,
    fighting: 0.5,
    poison: 1,
    ground: 1,
    flying: 1,
    psychic: 2,
    bug: 1,
    rock: 1,
    ghost: 2,
    dragon: 1,
    dark: 0.5,
    steel: 1,
    fairy: 0.5,
  },
  steel: {
    normal: 1,
    fire: 0.5,
    water: 0.5,
    electric: 0.5,
    grass: 1,
    ice: 2,
    fighting: 1,
    poison: 1,
    ground: 1,
    flying: 1,
    psychic: 1,
    bug: 1,
    rock: 2,
    ghost: 1,
    dragon: 1,
    dark: 1,
    steel: 0.5,
    fairy: 2,
  },
  fairy: {
    normal: 1,
    fire: 0.5,
    water: 1,
    electric: 1,
    grass: 1,
    ice: 1,
    fighting: 2,
    poison: 0.5,
    ground: 1,
    flying: 1,
    psychic: 1,
    bug: 1,
    rock: 1,
    ghost: 1,
    dragon: 2,
    dark: 2,
    steel: 0.5,
    fairy: 1,
  },
};

// Generations data
export const GENERATIONS = [
  {
    id: 1,
    name: "Generation I",
    region: "Kanto",
    pokemonRange: { start: 1, end: 151 },
  },
  {
    id: 2,
    name: "Generation II",
    region: "Johto",
    pokemonRange: { start: 152, end: 251 },
  },
  {
    id: 3,
    name: "Generation III",
    region: "Hoenn",
    pokemonRange: { start: 252, end: 386 },
  },
  {
    id: 4,
    name: "Generation IV",
    region: "Sinnoh",
    pokemonRange: { start: 387, end: 493 },
  },
  {
    id: 5,
    name: "Generation V",
    region: "Unova",
    pokemonRange: { start: 494, end: 649 },
  },
  {
    id: 6,
    name: "Generation VI",
    region: "Kalos",
    pokemonRange: { start: 650, end: 721 },
  },
  {
    id: 7,
    name: "Generation VII",
    region: "Alola",
    pokemonRange: { start: 722, end: 809 },
  },
  {
    id: 8,
    name: "Generation VIII",
    region: "Galar",
    pokemonRange: { start: 810, end: 905 },
  },
  {
    id: 9,
    name: "Generation IX",
    region: "Paldea",
    pokemonRange: { start: 906, end: 1025 },
  },
];

// Type colors for styling
export const TYPE_COLORS: Record<PokemonType, string> = {
  normal: "#A8A878",
  fire: "#F08030",
  water: "#6890F0",
  electric: "#F8D030",
  grass: "#78C850",
  ice: "#98D8D8",
  fighting: "#C03028",
  poison: "#A040A0",
  ground: "#E0C068",
  flying: "#A890F0",
  psychic: "#F85888",
  bug: "#A8B820",
  rock: "#B8A038",
  ghost: "#705898",
  dragon: "#7038F8",
  dark: "#705848",
  steel: "#B8B8D0",
  fairy: "#EE99AC",
};

// Raw API types
interface RawPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: { slot: number; type: { name: string; url: string } }[];
  stats: {
    base_stat: number;
    effort: number;
    stat: { name: string; url: string };
  }[];
  abilities: {
    ability: { name: string; url: string };
    is_hidden: boolean;
    slot: number;
  }[];
  sprites: {
    front_default: string | null;
    front_shiny: string | null;
    back_default: string | null;
    back_shiny: string | null;
    other?: {
      "official-artwork"?: {
        front_default: string | null;
        front_shiny: string | null;
      };
    };
  };
  moves: {
    move: { name: string; url: string };
    version_group_details: {
      level_learned_at: number;
      move_learn_method: { name: string };
      version_group: { name: string };
    }[];
  }[];
}

interface RawPokemonSpecies {
  gender_rate: number;
  capture_rate: number;
  base_happiness: number;
  growth_rate: { name: string; url: string };
  egg_groups: { name: string; url: string }[];
  hatch_counter: number;
  generation: { name: string; url: string };
  genera: { genus: string; language: { name: string } }[];
  evolution_chain: { url: string };
  varieties?: { is_default: boolean; pokemon: { name: string; url: string } }[];
}

interface RawEvolutionChain {
  id: number;
  chain: RawEvolutionChainNode;
}

interface RawEvolutionChainNode {
  species: { name: string; url: string };
  evolves_to: RawEvolutionChainNode[];
  evolution_details: {
    trigger: { name: string };
    min_level: number | null;
    item: { name: string } | null;
    time_of_day: string;
    min_happiness: number | null;
    location: { name: string } | null;
    held_item: { name: string } | null;
    known_move: { name: string } | null;
    known_move_type: { name: string } | null;
    party_species: { name: string } | null;
    party_type: { name: string } | null;
    trade_species: { name: string } | null;
  }[];
}
