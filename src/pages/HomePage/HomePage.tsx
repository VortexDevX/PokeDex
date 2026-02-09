import { useState, useEffect, useMemo, useCallback, memo } from "react";
import { getPokemonPage } from "../../services/pokeapi";
import type { PokemonListItem, PokemonType } from "../../types/pokemon";
import { PokemonCard } from "../../components/PokemonCard/PokemonCard";
import { SearchBar } from "../../components/SearchBar/SearchBar";
import { Search, Loader2 } from "lucide-react";
import "./HomePage.css";

const PAGE_SIZE = 24;

// Memoized PokemonCard wrapper to prevent unnecessary re-renders
const MemoizedPokemonCard = memo(PokemonCard);

export function HomePage() {
  const [pokemon, setPokemon] = useState<PokemonListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  // Filter state
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<PokemonType | "">("");
  const [genFilter, setGenFilter] = useState<number | "">("");
  const [sortBy, setSortBy] = useState("id-asc");

  // Load initial page of Pokemon
  useEffect(() => {
    async function loadInitialPage() {
      try {
        setLoading(true);
        const result = await getPokemonPage(1, PAGE_SIZE);
        setPokemon(result.pokemon);
        setHasMore(result.hasMore);
        setTotalCount(result.total);
        setPage(1);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load Pokémon");
      } finally {
        setLoading(false);
      }
    }

    loadInitialPage();
  }, []);

  // Load more Pokemon
  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;

    try {
      setLoadingMore(true);
      const nextPage = page + 1;
      const result = await getPokemonPage(nextPage, PAGE_SIZE);

      setPokemon((prev) => [...prev, ...result.pokemon]);
      setHasMore(result.hasMore);
      setPage(nextPage);
    } catch (err) {
      console.error("Failed to load more Pokemon:", err);
    } finally {
      setLoadingMore(false);
    }
  }, [page, loadingMore, hasMore]);

  // Filtered and sorted Pokemon
  const filteredPokemon = useMemo(() => {
    let result = [...pokemon];

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(searchLower) ||
          p.id.toString().includes(search),
      );
    }

    // Type filter
    if (typeFilter) {
      result = result.filter((p) => p.types.includes(typeFilter));
    }

    // Generation filter
    if (genFilter) {
      result = result.filter((p) => p.generation === genFilter);
    }

    // Sorting
    const [sortField, sortOrder] = sortBy.split("-");
    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === "id") {
        comparison = a.id - b.id;
      } else if (sortField === "name") {
        comparison = a.name.localeCompare(b.name);
      }
      return sortOrder === "desc" ? -comparison : comparison;
    });

    return result;
  }, [pokemon, search, typeFilter, genFilter, sortBy]);

  // Check if filters are active (affects "Load More" visibility)
  const hasActiveFilters = search || typeFilter || genFilter;

  if (error) {
    return (
      <div className="home-page">
        <div className="container">
          <div className="error-message">
            <h2>⚠️ Error</h2>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <div className="container">
        <div className="home-hero">
          <h1 className="home-title">Pokédex</h1>
          <p className="home-subtitle">
            The complete encyclopedia of all {totalCount || "1000+"} Pokémon
            across every generation. Search, explore, and discover detailed
            information about each creature.
          </p>

          {!loading && (
            <div className="home-stats">
              <div className="home-stat">
                <div className="home-stat-value">{totalCount}</div>
                <div className="home-stat-label">Pokémon</div>
              </div>
              <div className="home-stat">
                <div className="home-stat-value">18</div>
                <div className="home-stat-label">Types</div>
              </div>
              <div className="home-stat">
                <div className="home-stat-value">9</div>
                <div className="home-stat-label">Generations</div>
              </div>
            </div>
          )}
        </div>

        {!loading && (
          <SearchBar
            search={search}
            onSearchChange={setSearch}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            genFilter={genFilter}
            onGenFilterChange={setGenFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
            resultCount={filteredPokemon.length}
          />
        )}

        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
            <p className="loading-text">Loading Pokémon...</p>
          </div>
        ) : filteredPokemon.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">
              <Search size={48} />
            </div>
            <h3>No Pokémon Found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="pokemon-grid">
              {filteredPokemon.map((p) => (
                <MemoizedPokemonCard key={p.id} pokemon={p} />
              ))}
            </div>

            {/* Load More Button - only show when no filters active */}
            {hasMore && !hasActiveFilters && (
              <div className="load-more-container">
                <button
                  className="load-more-button"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <>
                      <Loader2 size={18} className="spin" />
                      Loading...
                    </>
                  ) : (
                    `Load More (${pokemon.length} of ${totalCount})`
                  )}
                </button>
              </div>
            )}

            {/* Show message when filtering loaded data */}
            {hasActiveFilters && hasMore && (
              <div className="filter-notice">
                <p>
                  Showing {filteredPokemon.length} of {pokemon.length} loaded
                  Pokémon.
                  <button onClick={loadMore} disabled={loadingMore}>
                    {loadingMore ? "Loading..." : "Load more to search all"}
                  </button>
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
