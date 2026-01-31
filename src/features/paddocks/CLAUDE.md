# Paddocks Feature Documentation

## Overview

The **Paddocks (Potreros)** feature provides comprehensive paddock management with an integrated map editor for creating and editing geometric boundaries.

## Architecture

Follows Clean Architecture with clear separation of concerns:

```
paddocks/
├── domain/
│   └── types.ts                          # Zod schemas, TypeScript types
├── infrastructure/
│   └── paddocks-api-client.ts            # API communication
├── presentation/
│   ├── components/
│   │   ├── paddocks-client.tsx           # Client orchestrator
│   │   ├── paddocks-table.tsx            # Table display
│   │   ├── paddock-form-modal.tsx        # Create/Edit modal with map
│   │   ├── paddock-map-editor.tsx        # Embedded map editor
│   │   ├── paddock-details-panel.tsx     # Details view
│   │   ├── delete-confirmation-modal.tsx # Delete confirmation
│   │   └── page-header.tsx               # Page header
│   ├── hooks/
│   │   ├── use-modal-state.ts            # Modal state management
│   │   └── use-paddock-actions.ts        # CRUD action handlers
│   ├── pages/
│   │   └── paddocks-page.tsx             # Server Component page
│   └── types/
│       └── modal-types.ts                # Modal state types
├── application/
│   └── actions.ts                        # Server Actions (CRUD)
└── index.ts                              # Public API
```

## Key Features

### 1. **Table-Based Management**
- View all paddocks in a sortable table
- Columns: Name, Description, Area (ha), Status (Active/Inactive), Actions
- Empty state with helpful message
- Responsive design with horizontal scroll on mobile

### 2. **Map-Based Geometry Editing**
- Embedded MapLibre GL JS map in modal
- Draw polygon tool for creating boundaries
- Edit existing polygons
- Automatic area calculation in hectares
- Uses MapTiler API for base maps

### 3. **CRUD Operations**
- **Create**: Modal with form + map editor
- **Read**: Details panel with read-only map
- **Update**: Same modal as create, pre-filled with data
- **Delete**: Confirmation dialog with paddock details

### 4. **Farm Context**
- Uses `farmId` from active farm selection
- All operations scoped to current farm
- Validates farm context before operations

## Domain Types

### Paddock
```typescript
interface Paddock {
  id: string;              // UUID
  name: string;            // Paddock name
  description: string | null;
  farmId: string;          // Parent farm UUID
  areaHa: number;          // Area in hectares
  geometry: GeoJSONGeometry; // Polygon geometry
  isActive: boolean;       // Active status
  createdAt: string;       // ISO datetime
  updatedAt: string;       // ISO datetime
}
```

### GeoJSON Geometry
```typescript
interface GeoJSONGeometry {
  type: "Polygon";
  coordinates: number[][][]; // [[[lon, lat], ...]]
}
```

## API Endpoints

All endpoints are prefixed with `/farms/:farmId/paddocks`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List all paddocks |
| GET | `/:id` | Get single paddock |
| POST | `/` | Create new paddock |
| PATCH | `/:id` | Update paddock |
| DELETE | `/:id` | Delete paddock (soft) |

### Request/Response Examples

**Create Paddock:**
```json
POST /farms/{farmId}/paddocks
{
  "name": "Potrero Norte",
  "description": "Frente al camino principal",
  "geometry": {
    "type": "Polygon",
    "coordinates": [
      [
        [-58.123, -34.456],
        [-58.124, -34.456],
        [-58.124, -34.457],
        [-58.123, -34.457],
        [-58.123, -34.456]
      ]
    ]
  }
}
```

**Response:**
```json
{
  "id": "uuid",
  "name": "Potrero Norte",
  "description": "Frente al camino principal",
  "farmId": "farm-uuid",
  "areaHa": 12.34,
  "geometry": { ... },
  "isActive": true,
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T10:00:00Z"
}
```

## Component Architecture

### Server Component Pattern
```typescript
// paddocks-page.tsx (Server Component)
export async function PaddocksPage() {
  const farmId = await getActiveFarmId();
  const result = await getPaddocksAction();
  return <PaddocksClient initialPaddocks={result.data || []} />;
}
```

### Client Orchestrator
```typescript
// paddocks-client.tsx (Client Component)
export function PaddocksClient({ initialPaddocks }) {
  const modalState = useModalState();
  const { handleDelete } = usePaddockActions();

  return (
    <>
      <PageHeader onCreateClick={modalState.openCreateModal} />
      <PaddocksTable paddocks={initialPaddocks} />
      <PaddockFormModal {...modalState} />
      <PaddockDetailsPanel {...modalState} />
      <DeleteConfirmationModal {...modalState} />
    </>
  );
}
```

### Map Editor Component
```typescript
<PaddockMapEditor
  initialGeometry={paddock?.geometry}
  onGeometryChange={(geom) => setGeometry(geom)}
  onAreaChange={(area) => setAreaHa(area)}
  height="450px"
  enableDrawing={true}
/>
```

## Server Actions

### getPaddocksAction()
Fetches all paddocks for the active farm.

```typescript
const result = await getPaddocksAction();
// Returns: { data: Paddock[] | null, error: string | null }
```

### createPaddockAction(prevState, formData)
Creates a new paddock with form validation.

```typescript
const [state, formAction] = useActionState(createPaddockAction, null);
```

### updatePaddockAction(paddockId, prevState, formData)
Updates an existing paddock.

```typescript
const boundAction = updatePaddockAction.bind(null, paddockId);
const [state, formAction] = useActionState(boundAction, null);
```

### deletePaddockAction(paddockId)
Soft deletes a paddock.

```typescript
await deletePaddockAction(paddockId);
```

## Hooks

### useModalState()
Manages modal state (create, edit, view, delete).

```typescript
const {
  type,              // 'create' | 'edit' | 'view' | 'delete' | null
  paddock,           // Currently selected paddock
  openCreateModal,
  openEditModal,
  openViewModal,
  openDeleteModal,
  closeModal,
} = useModalState();
```

### usePaddockActions({ onActionComplete })
Handles CRUD actions with toast notifications.

```typescript
const { handleDelete, handleSuccess } = usePaddockActions({
  onActionComplete: closeModal,
});
```

## Map Integration

### MapLibre GL JS
- **Base Maps**: MapTiler Streets v2
- **Drawing**: MapLibre GL Draw plugin
- **Area Calculation**: @turf/area library

### Map Features
- Draw polygon tool
- Edit existing polygons
- Delete polygons
- Zoom to feature bounds
- Navigation controls (zoom, rotate)

### Map Configuration
```typescript
const MAPTILER_API_KEY = process.env.NEXT_PUBLIC_MAPTILER_API_KEY;
const MAPTILER_STYLE = `https://api.maptiler.com/maps/streets-v2/style.json?key=${MAPTILER_API_KEY}`;

const DEFAULT_CENTER = [-58.123, -34.456]; // Argentina
const DEFAULT_ZOOM = 13;
```

## Form Validation

All forms use Zod schemas for validation:

### Create Schema
```typescript
const createPaddockSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional().nullable(),
  geometry: geoJsonGeometrySchema,
});
```

### Update Schema
```typescript
const updatePaddockSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional().nullable(),
  geometry: geoJsonGeometrySchema.optional(),
});
```

## Error Handling

### Farm Context Validation
```typescript
const farmId = await getActiveFarmId();
if (!farmId) {
  return { error: "No hay campo activo seleccionado" };
}
```

### API Error Handling
```typescript
try {
  await PaddocksApiClient.create(farmId, data);
} catch (error) {
  return {
    error: error instanceof Error ? error.message : "Error al crear el potrero",
  };
}
```

### Form Error Display
```typescript
{state?.error && (
  <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-md">
    {state.error}
  </div>
)}

{state?.fieldErrors?.name && (
  <p className="text-sm text-destructive">
    {state.fieldErrors.name[0]}
  </p>
)}
```

## Usage Examples

### Basic Usage
1. Navigate to `/paddocks`
2. Click "Crear Potrero" button
3. Fill in name and description
4. Draw polygon on map
5. Click "Crear Potrero" to save

### Editing
1. Click "Editar" button on table row
2. Modify form fields and/or polygon
3. Click "Guardar Cambios"

### Viewing Details
1. Click "Ver" (eye icon) on table row
2. View paddock details with read-only map
3. Click "Editar Potrero" to switch to edit mode

### Deleting
1. Click "Eliminar" (trash icon) on table row
2. Confirm deletion in modal
3. Paddock is soft deleted

## Common Issues

### Map Not Loading
**Problem**: Map shows blank or error overlay

**Solutions**:
1. Check `NEXT_PUBLIC_MAPTILER_API_KEY` is set in `.env.local`
2. Verify MapTiler API key is valid
3. Check browser console for errors
4. Verify internet connection

### No Active Farm Error
**Problem**: "No hay campo activo seleccionado" message

**Solution**: Select a farm using the farm selector in the header

### Geometry Not Saving
**Problem**: Form submits but geometry is empty

**Solutions**:
1. Ensure polygon is drawn on map
2. Check that drawing mode is complete (close polygon)
3. Verify map editor `onGeometryChange` callback is firing

### Area Calculation Issues
**Problem**: Area shows as 0 or incorrect value

**Solutions**:
1. Verify polygon coordinates are in correct order
2. Check that coordinates use WGS84 (EPSG:4326)
3. Ensure polygon is closed (first and last points match)

## Testing Checklist

- [ ] Create paddock with valid data
- [ ] Create paddock with missing name (validation)
- [ ] Create paddock without drawing polygon (validation)
- [ ] Edit paddock name
- [ ] Edit paddock geometry
- [ ] View paddock details
- [ ] Delete paddock
- [ ] Cancel create/edit operations
- [ ] Test with no active farm
- [ ] Test map drawing tools
- [ ] Test area calculation
- [ ] Test responsive table on mobile
- [ ] Test all modals (create, edit, view, delete)

## Future Enhancements

Potential improvements for the paddocks feature:

1. **Batch Operations**
   - Select multiple paddocks
   - Bulk delete
   - Export selected

2. **Advanced Filtering**
   - Filter by status (active/inactive)
   - Search by name
   - Sort by area

3. **Paddock Analytics**
   - Total area by status
   - Paddock utilization metrics
   - Historical tracking

4. **Import/Export**
   - Import from KML/GeoJSON
   - Export to various formats
   - Bulk import via CSV

5. **Mobile App**
   - Offline paddock editing
   - GPS tracking for boundary creation
   - Photo attachments

## Related Documentation

- Main CLAUDE.md → [/CLAUDE.md](../../CLAUDE.md)
- Shared Module → [/src/shared/CLAUDE.md](../../shared/CLAUDE.md)
- Map Feature → [/src/features/map/CLAUDE.md](../map/CLAUDE.md)
- Herd Groups (reference pattern) → [/src/features/herd-groups/](../herd-groups/)

## Resources

- **MapLibre GL JS**: https://maplibre.org
- **MapLibre GL Draw**: https://github.com/maplibre/maplibre-gl-draw
- **MapTiler**: https://www.maptiler.com
- **Turf.js**: https://turfjs.org
- **GeoJSON Spec**: https://geojson.org
