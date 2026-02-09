import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { Search, X, ChevronDown } from "lucide-react";
import { getAllPokemon } from "../../services/pokeapi";
import type { PokemonListItem } from "../../types/pokemon";
import "./PokemonSearchSelect.css";

interface PokemonSearchSelectProps {
  value: number | null;
  onChange: (id: number | null) => void;
  placeholder?: string;
  excludeIds?: number[];
  label?: string;
}

// Global cache for Pokemon list
let cachedPokemon: PokemonListItem[] | null = null;
let loadingPromise: Promise<PokemonListItem[]> | null = null;

async function getCachedPokemonList(): Promise<PokemonListItem[]> {
  if (cachedPokemon) {
    return cachedPokemon;
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = getAllPokemon().then((data) => {
    cachedPokemon = data;
    return data;
  });

  return loadingPromise;
}

export function PokemonSearchSelect({
  value,
  onChange,
  placeholder = "Search Pokémon...",
  excludeIds = [],
  label,
}: PokemonSearchSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [pokemon, setPokemon] = useState<PokemonListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Load Pokemon list (uses global cache)
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getCachedPokemonList();
        setPokemon(data);
      } catch (err) {
        console.error("Failed to load Pokemon:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Update coords when opening or resizing
  const updateCoords = useCallback(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      updateCoords();
      window.addEventListener("resize", updateCoords);
      window.addEventListener("scroll", updateCoords, true);
    }
    return () => {
      window.removeEventListener("resize", updateCoords);
      window.removeEventListener("scroll", updateCoords, true);
    };
  }, [isOpen, updateCoords]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        listRef.current &&
        !listRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter Pokemon based on search and excludeIds
  const filteredPokemon = useMemo(() => {
    let result = pokemon.filter((p) => !excludeIds.includes(p.id));

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(searchLower) ||
          p.id.toString().includes(search),
      );
    }

    return result.slice(0, 50); // Limit for performance
  }, [pokemon, search, excludeIds]);

  // Get selected Pokemon
  const selectedPokemon = useMemo(() => {
    if (!value) return null;
    return pokemon.find((p) => p.id === value) || null;
  }, [value, pokemon]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) {
        if (e.key === "Enter" || e.key === "ArrowDown") {
          setIsOpen(true);
          e.preventDefault();
        }
        return;
      }

      switch (e.key) {
        case "ArrowDown":
          setHighlightedIndex((prev) =>
            Math.min(prev + 1, filteredPokemon.length - 1),
          );
          e.preventDefault();
          break;
        case "ArrowUp":
          setHighlightedIndex((prev) => Math.max(prev - 1, 0));
          e.preventDefault();
          break;
        case "Enter":
          if (filteredPokemon[highlightedIndex]) {
            handleSelect(filteredPokemon[highlightedIndex].id);
          }
          e.preventDefault();
          break;
        case "Escape":
          setIsOpen(false);
          setSearch("");
          break;
      }
    },
    [isOpen, filteredPokemon, highlightedIndex],
  );

  // Scroll highlighted item into view
  useEffect(() => {
    if (isOpen && listRef.current) {
      const highlightedItem = listRef.current.children[
        highlightedIndex
      ] as HTMLElement;
      if (highlightedItem) {
        highlightedItem.scrollIntoView({ block: "nearest" });
      }
    }
  }, [highlightedIndex, isOpen]);

  // Reset highlight when search changes
  useEffect(() => {
    setHighlightedIndex(0);
  }, [search]);

  const handleSelect = (id: number) => {
    onChange(id);
    setIsOpen(false);
    setSearch("");
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setSearch("");
  };

  const handleInputClick = () => {
    setIsOpen(true);
    inputRef.current?.focus();
  };

  return (
    <div className="pokemon-search-select" ref={containerRef}>
      {label && <label className="pokemon-search-label">{label}</label>}

      <div
        className={`pokemon-search-input-wrapper ${isOpen ? "open" : ""}`}
        onClick={handleInputClick}
      >
        {selectedPokemon && !isOpen ? (
          <div className="pokemon-search-selected">
            <img
              src={selectedPokemon.sprite}
              alt={selectedPokemon.name}
              className="pokemon-search-sprite"
            />
            <span className="pokemon-search-name">
              #{selectedPokemon.id} {selectedPokemon.name}
            </span>
            <button
              className="pokemon-search-clear"
              onClick={handleClear}
              type="button"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <>
            <Search size={16} className="pokemon-search-icon" />
            <input
              ref={inputRef}
              type="text"
              className="pokemon-search-input"
              placeholder={placeholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsOpen(true)}
            />
            <ChevronDown
              size={16}
              className={`pokemon-search-chevron ${isOpen ? "open" : ""}`}
            />
          </>
        )}
      </div>

      {isOpen &&
        createPortal(
          <div
            className="pokemon-search-dropdown-portal"
            ref={listRef}
            style={{
              position: "absolute",
              top: coords.top + 8, // Add a little gap
              left: coords.left,
              width: coords.width,
            }}
          >
            {loading ? (
              <div className="pokemon-search-loading">Loading Pokémon...</div>
            ) : filteredPokemon.length === 0 ? (
              <div className="pokemon-search-empty">No Pokémon found</div>
            ) : (
              filteredPokemon.map((p, index) => (
                <div
                  key={p.id}
                  className={`pokemon-search-option ${
                    index === highlightedIndex ? "highlighted" : ""
                  } ${value === p.id ? "selected" : ""}`}
                  onClick={() => handleSelect(p.id)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  <img
                    src={p.sprite}
                    alt={p.name}
                    className="pokemon-option-sprite"
                  />
                  <span className="pokemon-option-id">#{p.id}</span>
                  <span className="pokemon-option-name">{p.name}</span>
                </div>
              ))
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
