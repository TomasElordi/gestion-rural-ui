# Map Feature

## Overview

Interactive map for managing paddocks, water points, and grazing events using **MapLibre GL JS**.

## Architecture

```
map/
├── domain/
│   ├── types.ts                    # Paddock, WaterPoint, GrazingEvent types
│   └── geocoding-types.ts          # Geocoding search types
├── infrastructure/
│   ├── paddocks-api-client.ts      # Paddocks CRUD API
│   ├── water-points-api-client.ts  # Water points CRUD API
│   └── maptiler-geocoding-client.ts # Geocoding search API
├── presentation/
│   ├── components/
│   │   ├── map-view.tsx            # Main map component
│   │   ├── map-container.tsx       # Map DOM container
│   │   ├── map-toolbar.tsx         # Drawing tools toolbar
│   │   ├── map-search.tsx          # Geocoding search box
│   │   ├── map-geolocation-button.tsx # User location button
│   │   ├── map-panels.tsx          # Side panels container
│   │   ├── paddock-details-panel.tsx
│   │   ├── water-point-details-panel.tsx
│   │   ├── map-modals.tsx          # Modals container
│   │   ├── paddock-form-modal.tsx
│   │   ├── water-point-form-modal.tsx
│   │   └── delete-confirmation-modal.tsx
│   ├── hooks/
│   │   ├── use-map-instance.ts     # Map initialization & lifecycle
│   │   ├── use-map-layers.ts       # Layer management
│   │   ├── use-map-drawing.ts      # Drawing mode handling
│   │   ├── use-map-layer-sync.ts   # Sync layers with data
│   │   ├── use-map-state.ts        # Map state management
│   │   ├── use-map-modes.ts        # Map mode handling
│   │   └── use-map-actions.ts      # Map action handlers
│   ├── utils/
│   │   └── layer-manager.ts        # GeoJSON layer creation
│   ├── config/
│   │   └── map-constants.ts        # Map configuration constants
│   ├── types/
│   │   └── map-internal-types.ts   # Internal map types
│   └── pages/
│       └── map-page.tsx            # Map page component
├── application/
│   └── actions.ts                  # Server actions (CRUD operations)
└── index.ts                         # Public API exports
```

## Key Features

- **Interactive Map** - MapLibre GL JS with vector tiles
- **Drawing Tools** - Create/edit polygons and markers
- **Paddock Management** - CRUD operations for grazing areas
- **Water Points** - Manage water sources on the map
- **Geocoding Search** - Find locations by name
- **Geolocation** - Center map on user's location
- **Feature Selection** - Click features to view details
- **Real-time Sync** - Updates reflect immediately

## Map Hooks Architecture

### Core Hooks

```typescript
// 1. Initialize map instance
const { map, isMapReady } = useMapInstance({
  container: mapContainerRef,
  center: MAP_CONSTANTS.DEFAULT_CENTER,
  zoom: MAP_CONSTANTS.DEFAULT_ZOOM,
});

// 2. Manage layers (paddocks, water points)
useMapLayers({
  map,
  isMapReady,
  paddocks,
  waterPoints,
  selectedFeature,
});

// 3. Handle drawing interactions
const { startDrawing, cancelDrawing } = useMapDrawing({
  map,
  isMapReady,
  mapMode,
  onDrawComplete,
});

// 4. Sync layers when data changes
useMapLayerSync({
  map,
  isMapReady,
  paddocks,
  waterPoints,
  selectedFeature,
});

// 5. Map state management
const {
  mapMode,
  selectedFeature,
  setMapMode,
  setSelectedFeature,
  clearSelection,
} = useMapState();

// 6. Action handlers
const {
  handleFeatureClick,
  handleDeleteFeature,
  handleCreatePaddock,
  handleUpdatePaddock,
  handleCreateWaterPoint,
  handleUpdateWaterPoint,
} = useMapActions({
  organizationId,
  selectedFarmId,
  setSelectedFeature,
  setMapMode,
});
```

## Map Modes

The map operates in different modes:

```typescript
export type MapMode =
  | "view"              // Default - navigate, select features
  | "draw-paddock"      // Drawing polygon for paddock
  | "draw-water-point"  // Placing marker for water point
  | "edit";             // Editing existing geometry (TBD)
```

### Mode Transitions

```
VIEW MODE (default)
  ├─► Click "Nuevo Potrero" → DRAW-PADDOCK
  ├─► Click "Nuevo Bebedero" → DRAW-WATER-POINT
  ├─► Click feature → Select feature (stay in VIEW)
  └─► Click map background → Clear selection

DRAW-PADDOCK
  ├─► Complete polygon → Save → VIEW
  ├─► Press ESC → Cancel → VIEW
  └─► Click "Cancelar" → VIEW

DRAW-WATER-POINT
  ├─► Click map → Place marker → Save → VIEW
  ├─► Press ESC → Cancel → VIEW
  └─► Click "Cancelar" → VIEW
```

## Map Components

### MapView (Main Component)

```typescript
export function MapView({ organizationId, selectedFarmId }: Props) {
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Initialize map
  const { map, isMapReady } = useMapInstance({
    container: mapContainerRef,
    center: MAP_CONSTANTS.DEFAULT_CENTER,
    zoom: MAP_CONSTANTS.DEFAULT_ZOOM,
  });

  // State management
  const { mapMode, selectedFeature, setMapMode } = useMapState();

  // Load data
  const paddocks = await getPaddocks(organizationId, selectedFarmId);
  const waterPoints = await getWaterPoints(organizationId, selectedFarmId);

  // Setup layers
  useMapLayers({ map, isMapReady, paddocks, waterPoints, selectedFeature });

  // Setup drawing
  const { startDrawing } = useMapDrawing({
    map,
    isMapReady,
    mapMode,
    onDrawComplete: handleDrawComplete,
  });

  // Actions
  const actions = useMapActions({
    organizationId,
    selectedFarmId,
    setSelectedFeature,
    setMapMode,
  });

  return (
    <div className="relative h-screen">
      {/* Map Container */}
      <MapContainer ref={mapContainerRef} />

      {/* Toolbar */}
      <MapToolbar
        mapMode={mapMode}
        onStartDrawPaddock={() => {
          setMapMode("draw-paddock");
          startDrawing("polygon");
        }}
        onStartDrawWaterPoint={() => {
          setMapMode("draw-water-point");
          startDrawing("point");
        }}
      />

      {/* Search */}
      <MapSearch map={map} />

      {/* Geolocation */}
      <MapGeolocationButton map={map} />

      {/* Details Panels */}
      {selectedFeature?.type === "paddock" && (
        <PaddockDetailsPanel
          paddock={selectedFeature.data}
          onEdit={actions.handleUpdatePaddock}
          onDelete={actions.handleDeleteFeature}
        />
      )}

      {/* Modals */}
      <PaddockFormModal
        isOpen={showPaddockForm}
        onSave={actions.handleCreatePaddock}
      />
    </div>
  );
}
```

### Layer Manager (`utils/layer-manager.ts`)

Utilities for creating GeoJSON layers:

```typescript
export function createPaddocksLayer(paddocks: Paddock[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: paddocks.map((paddock) => ({
      type: "Feature",
      id: paddock.id,
      geometry: paddock.geometry,
      properties: {
        name: paddock.name,
        area: paddock.area,
        state: paddock.state,
        type: "paddock",
      },
    })),
  };
}

export function createWaterPointsLayer(waterPoints: WaterPoint[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: waterPoints.map((wp) => ({
      type: "Feature",
      id: wp.id,
      geometry: wp.geometry,
      properties: {
        name: wp.name,
        type: "water-point",
        waterType: wp.type,
      },
    })),
  };
}

export function createSelectedFeatureLayer(
  feature: Paddock | WaterPoint | null,
  featureType: "paddock" | "water-point"
): GeoJSON.FeatureCollection {
  if (!feature) return { type: "FeatureCollection", features: [] };

  return {
    type: "FeatureCollection",
    features: [{
      type: "Feature",
      id: feature.id,
      geometry: feature.geometry,
      properties: { type: featureType },
    }],
  };
}
```

## Map Configuration

All map constants are centralized in `config/map-constants.ts`:

```typescript
export const MAP_CONSTANTS = {
  // Map initialization
  DEFAULT_CENTER: { lng: -58.3816, lat: -34.6037 }, // Buenos Aires
  DEFAULT_ZOOM: 12,
  MIN_ZOOM: 2,
  MAX_ZOOM: 20,

  // MapTiler
  STYLE_URL: `https://api.maptiler.com/maps/streets-v2/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_API_KEY}`,

  // Geocoding
  GEOCODING_DEBOUNCE_MS: 300,
  GEOCODING_MIN_QUERY_LENGTH: 3,
} as const;

export const LAYER_IDS = {
  // Source layers
  PADDOCKS: "paddocks-layer",
  WATER_POINTS: "water-points-layer",

  // Highlight layers
  SELECTED_PADDOCK: "selected-paddock",
  SELECTED_WATER_POINT: "selected-water-point",
} as const;

export const LAYER_STYLES = {
  PADDOCK: {
    fillColor: "#10B981",
    fillOpacity: 0.3,
    lineColor: "#059669",
    lineWidth: 2,
  },
  PADDOCK_SELECTED: {
    fillColor: "#FBBF24",
    fillOpacity: 0.4,
    lineColor: "#F59E0B",
    lineWidth: 3,
  },
  WATER_POINT: {
    iconImage: "water-drop",
    iconSize: 1.5,
  },
} as const;
```

## Drawing Flow

### Drawing a Paddock

```
1. User clicks "Nuevo Potrero" button
   ↓
2. setMapMode("draw-paddock")
   ↓
3. startDrawing("polygon")
   ↓
4. MapLibre Draw activates
   ↓
5. User draws polygon on map
   ↓
6. User completes polygon (double-click)
   ↓
7. onDrawComplete(geometry)
   ↓
8. Show PaddockFormModal with geometry
   ↓
9. User fills form (name, farm, etc.)
   ↓
10. handleCreatePaddock({ name, geometry, ... })
    ↓
11. API call: POST /organizations/:orgId/paddocks
    ↓
12. Refresh paddocks data
    ↓
13. setMapMode("view")
```

### Drawing a Water Point

```
1. User clicks "Nuevo Bebedero" button
   ↓
2. setMapMode("draw-water-point")
   ↓
3. startDrawing("point")
   ↓
4. User clicks map location
   ↓
5. onDrawComplete(geometry)
   ↓
6. Show WaterPointFormModal with geometry
   ↓
7. User fills form (name, type, etc.)
   ↓
8. handleCreateWaterPoint({ name, geometry, ... })
   ↓
9. API call: POST /organizations/:orgId/water-points
   ↓
10. Refresh water points data
    ↓
11. setMapMode("view")
```

## Geocoding Integration

### MapTiler Geocoding API

Proxied through Next.js API route to hide API key:

```typescript
// app/api/geocoding/search/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");

  const response = await fetch(
    `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${process.env.NEXT_PUBLIC_MAPTILER_API_KEY}`
  );

  const data = await response.json();
  return Response.json(data);
}
```

### MapSearch Component

```typescript
export function MapSearch({ map }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodingResult[]>([]);

  const handleSearch = useDebouncedCallback(async (q: string) => {
    if (q.length < MAP_CONSTANTS.GEOCODING_MIN_QUERY_LENGTH) return;

    const response = await fetch(`/api/geocoding/search?query=${q}`);
    const data = await response.json();
    setResults(data.features);
  }, MAP_CONSTANTS.GEOCODING_DEBOUNCE_MS);

  const handleSelectResult = (result: GeocodingResult) => {
    const [lng, lat] = result.geometry.coordinates;
    map?.flyTo({ center: [lng, lat], zoom: 14 });
    setResults([]);
  };

  return (
    <div className="absolute top-4 left-4 w-80">
      <Input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          handleSearch(e.target.value);
        }}
        placeholder="Buscar ubicación..."
      />
      {results.length > 0 && (
        <div className="mt-2 bg-white rounded shadow">
          {results.map((result) => (
            <button
              key={result.id}
              onClick={() => handleSelectResult(result)}
              className="w-full px-4 py-2 text-left hover:bg-gray-100"
            >
              {result.place_name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

## Backend Contract

### Paddocks Endpoints

**GET /organizations/:orgId/paddocks?farmId=:farmId**

Response:
```json
[
  {
    "id": "paddock-123",
    "name": "Potrero Norte",
    "area": 15.5,
    "perimeter": 2.3,
    "farmId": "farm-456",
    "state": "DESCANSANDO",
    "geometry": {
      "type": "Polygon",
      "coordinates": [[[lng, lat], [lng, lat], ...]]
    }
  }
]
```

**POST /organizations/:orgId/paddocks**

Request:
```json
{
  "name": "Nuevo Potrero",
  "farmId": "farm-456",
  "geometry": {
    "type": "Polygon",
    "coordinates": [[[lng, lat], [lng, lat], ...]]
  }
}
```

**PUT /organizations/:orgId/paddocks/:id**

Request: Same as POST

**DELETE /organizations/:orgId/paddocks/:id**

Response: `204 No Content`

### Water Points Endpoints

Similar to paddocks but with `/water-points` path.

## Common Issues

### 1. Map Not Rendering

**Problem:** Map container is blank

**Solutions:**
- Check `NEXT_PUBLIC_MAPTILER_API_KEY` is set
- Ensure map container has height (use `h-screen` or fixed height)
- Verify MapLibre CSS is imported
- Check browser console for errors

### 2. Drawing Not Working

**Problem:** Can't draw on map

**Solutions:**
- Verify `useMapDrawing` hook is called with correct mode
- Check MapLibre Draw is properly initialized
- Ensure draw mode is activated: `draw.changeMode('draw_polygon')`
- Check for JavaScript errors in console

### 3. Features Not Clickable

**Problem:** Clicking features doesn't select them

**Solutions:**
- Verify layer IDs match in `useMapLayers` and click handlers
- Check feature IDs are set correctly in GeoJSON
- Ensure click handler is registered on correct layers
- Use `map.queryRenderedFeatures()` to debug

### 4. Layers Not Updating

**Problem:** New features don't appear on map

**Solutions:**
- Check `useMapLayerSync` is properly configured
- Verify data is refreshed after mutations
- Ensure GeoJSON is valid
- Check source exists: `map.getSource(LAYER_IDS.PADDOCKS)`

## Performance Tips

1. **Debounce Search** - Use `useDebouncedCallback` for geocoding
2. **Memoize Layers** - Cache GeoJSON transformations
3. **Lazy Load MapLibre** - Use dynamic import for large map library
4. **Optimize Geometries** - Simplify complex polygons
5. **Limit Features** - Filter by viewport or farm
6. **Use Clustering** - For many water points

## Public API

```typescript
// What this feature exports (see index.ts)
export { MapView } from "./presentation/components/map-view";
export { MapPageContent } from "./presentation/pages/map-page";
export type { Paddock, WaterPoint, MapLayersResponse } from "./domain/types";
```

## Related Documentation

- Main CLAUDE.md → [/CLAUDE.md](../../../CLAUDE.md)
- MapLibre GL JS Docs → https://maplibre.org/maplibre-gl-js/docs/
- MapLibre Draw Docs → https://github.com/maplibre/maplibre-gl-draw
- MapTiler Docs → https://docs.maptiler.com/
