// ============================================================================
// MAP SEARCH COMPONENT
// ============================================================================

/**
 * Search component for geocoding and location lookup
 * Provides autocomplete functionality with debounced API calls
 */

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Search, X, Loader2, MapPin } from "lucide-react";
import { Input } from "@/shared/presentation/components/ui/input";
import { Button } from "@/shared/presentation/components/ui/button";
import { cn } from "@/shared/utils/cn";
import { THEME_CLASSES } from "@/shared/utils/theme";
import {
  geocodeSearch,
  type GeocodingSearchOptions,
} from "../../infrastructure/maptiler-geocoding-client";
import {
  type GeocodingResult,
  GeocodingError,
  GeocodingApiKeyError,
} from "../../domain/geocoding-types";

// ============================================================================
// CONSTANTS
// ============================================================================

const SEARCH_DEBOUNCE_MS = 400;
const MIN_SEARCH_LENGTH = 3;

const INPUT_CONFIG = {
  height: "h-10",
  padding: "pl-10 pr-10",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface MapSearchProps {
  /**
   * Callback when a search result is selected
   */
  onResultSelect: (result: GeocodingResult) => void;

  /**
   * Optional className for container
   */
  className?: string;

  /**
   * Optional geocoding search options
   */
  searchOptions?: GeocodingSearchOptions;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Map search component with autocomplete
 * Features:
 * - Debounced search to reduce API calls
 * - Loading states
 * - Error handling
 * - Keyboard navigation (Enter to select first result)
 * - Clear button
 */
export function MapSearch({
  onResultSelect,
  className,
  searchOptions,
}: MapSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isResultsVisible, setIsResultsVisible] = useState(false);

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced search
  const performSearch = useCallback(
    async (searchQuery: string) => {
      if (searchQuery.length < MIN_SEARCH_LENGTH) {
        setResults([]);
        setIsResultsVisible(false);
        return;
      }

      setIsSearching(true);
      setError(null);

      try {
        const searchResults = await geocodeSearch(searchQuery, searchOptions);
        setResults(searchResults);
        setIsResultsVisible(searchResults.length > 0);
      } catch (err) {
        console.error("Geocoding error:", err);

        if (err instanceof GeocodingApiKeyError) {
          setError("API key not configured. Check console for details.");
        } else if (err instanceof GeocodingError) {
          setError(err.message);
        } else {
          setError("Error searching location. Please try again.");
        }

        setResults([]);
        setIsResultsVisible(false);
      } finally {
        setIsSearching(false);
      }
    },
    [searchOptions]
  );

  // Handle input change with debouncing
  const handleInputChange = (value: string) => {
    setQuery(value);

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set new timeout
    if (value.trim()) {
      searchTimeoutRef.current = setTimeout(() => {
        performSearch(value.trim());
      }, SEARCH_DEBOUNCE_MS);
    } else {
      setResults([]);
      setIsResultsVisible(false);
      setError(null);
    }
  };

  // Handle result selection
  const handleResultClick = (result: GeocodingResult) => {
    onResultSelect(result);
    setQuery(result.placeName);
    setResults([]);
    setIsResultsVisible(false);
    inputRef.current?.blur();
  };

  // Handle clear button
  const handleClear = () => {
    setQuery("");
    setResults([]);
    setIsResultsVisible(false);
    setError(null);
    inputRef.current?.focus();
  };

  // Handle Enter key (select first result)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && results.length > 0) {
      handleResultClick(results[0]);
    } else if (e.key === "Escape") {
      setIsResultsVisible(false);
      inputRef.current?.blur();
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className={cn("relative w-full", className)}>
      {/* Search Input */}
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-tertiary"
          aria-hidden="true"
        />

        <Input
          ref={inputRef}
          type="text"
          placeholder="Buscar ubicación..."
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (results.length > 0) {
              setIsResultsVisible(true);
            }
          }}
          className={cn(
            INPUT_CONFIG.height,
            INPUT_CONFIG.padding,
            "bg-white shadow-lg border-border focus:border-border-focus",
            "placeholder:text-foreground-tertiary"
          )}
          aria-label="Search for location"
          aria-autocomplete="list"
          aria-expanded={isResultsVisible}
          aria-controls="search-results"
        />

        {/* Loading / Clear Button */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {isSearching ? (
            <Loader2 className="h-4 w-4 animate-spin text-foreground-tertiary" />
          ) : query ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="h-6 w-6 p-0 hover:bg-background-secondary"
              aria-label="Clear search"
            >
              <X className="h-3 w-3" />
            </Button>
          ) : null}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          className={cn(
            "mt-2 px-3 py-2 bg-error-bg border border-error-border rounded-lg",
            "text-sm text-error-text"
          )}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Results List */}
      {isResultsVisible && results.length > 0 && (
        <div
          id="search-results"
          className={cn(
            "absolute top-full left-0 right-0 mt-2 z-50",
            "bg-white rounded-lg shadow-xl border border-border",
            "max-h-72 overflow-y-auto"
          )}
          role="listbox"
        >
          {results.map((result, index) => (
            <SearchResultItem
              key={result.id}
              result={result}
              onClick={() => handleResultClick(result)}
              isFirst={index === 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

/**
 * Individual search result item
 */
interface SearchResultItemProps {
  result: GeocodingResult;
  onClick: () => void;
  isFirst: boolean;
}

function SearchResultItem({ result, onClick, isFirst }: SearchResultItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full px-4 py-3 text-left",
        "hover:bg-background-secondary active:bg-background-tertiary",
        "border-b border-border last:border-b-0",
        "transition-colors duration-150",
        "focus:outline-none focus:bg-background-secondary",
        "flex items-start gap-3"
      )}
      role="option"
      aria-selected={isFirst}
    >
      <MapPin
        className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary"
        aria-hidden="true"
      />

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {result.placeName}
        </p>

        {result.placeType.length > 0 && (
          <p className="text-xs text-foreground-tertiary mt-0.5">
            {result.placeType.join(", ")}
          </p>
        )}
      </div>
    </button>
  );
}
