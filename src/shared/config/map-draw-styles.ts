// ============================================================================
// MAP DRAW STYLES
// ============================================================================
// Layer styles for @mapbox/mapbox-gl-draw running on MapLibre GL 5.
//
// WHY: the draw library's default theme uses a data-driven `line-dasharray`
// (`["case", ..., [0.2, 2], [2, 0]]`). MapLibre 5 rejects it ("Expression name
// must be a string") and skips the line layers, so guide lines and polygon
// outlines never render while drawing or editing. These styles avoid
// data-driven dasharrays by splitting active and inactive states into separate
// layers, each with a constant dasharray.

import { BRAND_COLORS } from "./theme";

// ============================================================================
// CONSTANTS
// ============================================================================

const DRAW_COLORS = {
  inactive: BRAND_COLORS.primary.dark,
  active: BRAND_COLORS.secondary.DEFAULT,
  halo: "#FFFFFF",
} as const;

const FILL_OPACITY = { inactive: 0.3, active: 0.2 } as const;
const LINE_WIDTH = { halo: 5, stroke: 3 } as const;
const ACTIVE_DASH = [2, 1.5];
const VERTEX_RADIUS = { outer: 7, inner: 5 } as const;
const MIDPOINT_RADIUS = 4;
const POINT_RADIUS = { outer: 8, inner: 5 } as const;

const LINE_LAYOUT = { "line-cap": "round", "line-join": "round" } as const;

const IS_ACTIVE = ["==", "active", "true"];
const IS_INACTIVE = ["==", "active", "false"];
const IS_POLYGON = ["==", "$type", "Polygon"];
const IS_LINE_OR_POLYGON = [
  "any",
  ["==", "$type", "LineString"],
  ["==", "$type", "Polygon"],
];
const IS_POINT = ["==", "$type", "Point"];

// ============================================================================
// STYLES
// ============================================================================

/**
 * MapLibre 5 compatible styles for MapboxDraw.
 * Pass as the `styles` option of `new MapboxDraw({ styles })`.
 */
export const MAP_DRAW_STYLES: object[] = [
  // Polygon fill
  {
    id: "gl-draw-polygon-fill-inactive",
    type: "fill",
    filter: ["all", IS_INACTIVE, IS_POLYGON],
    paint: {
      "fill-color": DRAW_COLORS.inactive,
      "fill-opacity": FILL_OPACITY.inactive,
    },
  },
  {
    id: "gl-draw-polygon-fill-active",
    type: "fill",
    filter: ["all", IS_ACTIVE, IS_POLYGON],
    paint: {
      "fill-color": DRAW_COLORS.active,
      "fill-opacity": FILL_OPACITY.active,
    },
  },

  // Outlines and guide lines (white halo keeps them visible on satellite)
  {
    id: "gl-draw-lines-halo",
    type: "line",
    filter: IS_LINE_OR_POLYGON,
    layout: LINE_LAYOUT,
    paint: {
      "line-color": DRAW_COLORS.halo,
      "line-width": LINE_WIDTH.halo,
      "line-opacity": 0.6,
    },
  },
  {
    id: "gl-draw-lines-inactive",
    type: "line",
    filter: ["all", IS_INACTIVE, IS_LINE_OR_POLYGON],
    layout: LINE_LAYOUT,
    paint: {
      "line-color": DRAW_COLORS.inactive,
      "line-width": LINE_WIDTH.stroke,
    },
  },
  {
    id: "gl-draw-lines-active",
    type: "line",
    filter: ["all", IS_ACTIVE, IS_LINE_OR_POLYGON],
    layout: LINE_LAYOUT,
    paint: {
      "line-color": DRAW_COLORS.active,
      "line-width": LINE_WIDTH.stroke,
      "line-dasharray": ACTIVE_DASH,
    },
  },

  // Standalone points (features drawn as Point)
  {
    id: "gl-draw-point-outer",
    type: "circle",
    filter: ["all", IS_POINT, ["==", "meta", "feature"]],
    paint: {
      "circle-radius": POINT_RADIUS.outer,
      "circle-color": DRAW_COLORS.halo,
    },
  },
  {
    id: "gl-draw-point-inner-inactive",
    type: "circle",
    filter: ["all", IS_POINT, ["==", "meta", "feature"], IS_INACTIVE],
    paint: {
      "circle-radius": POINT_RADIUS.inner,
      "circle-color": DRAW_COLORS.inactive,
    },
  },
  {
    id: "gl-draw-point-inner-active",
    type: "circle",
    filter: ["all", IS_POINT, ["==", "meta", "feature"], IS_ACTIVE],
    paint: {
      "circle-radius": POINT_RADIUS.inner,
      "circle-color": DRAW_COLORS.active,
    },
  },

  // Vertices (visible while drawing or editing)
  {
    id: "gl-draw-vertex-outer",
    type: "circle",
    filter: [
      "all",
      IS_POINT,
      ["==", "meta", "vertex"],
      ["!=", "mode", "simple_select"],
    ],
    paint: {
      "circle-radius": VERTEX_RADIUS.outer,
      "circle-color": DRAW_COLORS.halo,
    },
  },
  {
    id: "gl-draw-vertex-inner",
    type: "circle",
    filter: [
      "all",
      IS_POINT,
      ["==", "meta", "vertex"],
      ["!=", "mode", "simple_select"],
    ],
    paint: {
      "circle-radius": VERTEX_RADIUS.inner,
      "circle-color": DRAW_COLORS.active,
    },
  },

  // Midpoints (drag to add a vertex)
  {
    id: "gl-draw-midpoint",
    type: "circle",
    filter: ["all", IS_POINT, ["==", "meta", "midpoint"]],
    paint: {
      "circle-radius": MIDPOINT_RADIUS,
      "circle-color": DRAW_COLORS.active,
      "circle-stroke-color": DRAW_COLORS.halo,
      "circle-stroke-width": 2,
    },
  },
];
