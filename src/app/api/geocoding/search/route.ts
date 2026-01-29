// ============================================================================
// GEOCODING SEARCH API ROUTE
// ============================================================================

/**
 * API Route: /api/geocoding/search
 *
 * Proxies geocoding requests to MapTiler API to avoid CORS issues.
 * This route runs server-side, so it can make external API calls without
 * browser CORS restrictions.
 */

import { NextRequest, NextResponse } from "next/server";

// ============================================================================
// CONSTANTS
// ============================================================================

const MAPTILER_GEOCODING_BASE_URL = "https://api.maptiler.com/geocoding";

// ============================================================================
// GET HANDLER
// ============================================================================

/**
 * GET /api/geocoding/search
 *
 * Query parameters:
 * - q: Search query (required)
 * - language: Response language (default: "es")
 * - limit: Max results (default: 5)
 * - country: Country filter (optional, global search by default)
 * - proximity: Proximity bias [lng,lat]
 * - bbox: Bounding box [west,south,east,north]
 */
export async function GET(request: NextRequest) {
  try {
    // Get search query from URL params
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    // Validate query
    if (!query || query.trim() === "") {
      return NextResponse.json(
        { error: "Query parameter 'q' is required" },
        { status: 400 }
      );
    }

    // Get API key from environment
    const apiKey = process.env.NEXT_PUBLIC_MAPTILER_API_KEY;
    if (!apiKey || apiKey === "YOUR_MAPTILER_API_KEY_HERE") {
      console.error("MapTiler API key not configured in environment variables");
      return NextResponse.json(
        { error: "Geocoding service not configured" },
        { status: 500 }
      );
    }

    // Build MapTiler API URL with parameters
    const maptilerParams = new URLSearchParams({
      key: apiKey,
      language: searchParams.get("language") || "es",
      limit: searchParams.get("limit") || "5",
    });

    // Add optional parameters
    const country = searchParams.get("country");
    if (country) {
      maptilerParams.append("country", country);
    }

    const proximity = searchParams.get("proximity");
    if (proximity) {
      maptilerParams.append("proximity", proximity);
    }

    const bbox = searchParams.get("bbox");
    if (bbox) {
      maptilerParams.append("bbox", bbox);
    }

    // Make request to MapTiler API
    const maptilerUrl = `${MAPTILER_GEOCODING_BASE_URL}/${encodeURIComponent(query)}.json?${maptilerParams}`;

    const response = await fetch(maptilerUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    // Handle API errors
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("MapTiler API error:", errorData);

      return NextResponse.json(
        {
          error: errorData.message || "Geocoding service error",
          code: errorData.code,
        },
        { status: response.status }
      );
    }

    // Return successful response
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Geocoding API route error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
