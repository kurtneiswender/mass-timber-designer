/**
 * Mass Timber Building Type Definitions
 *
 * Units convention:
 * - All internal measurements stored in INCHES for precision
 * - Display conversion to feet (imperial) or meters (metric)
 * - 3D world units are FEET (1 world unit = 1 foot)
 */

export type UnitSystem = 'imperial' | 'metric';

/**
 * Structural column grid parameters
 * Defines bay spacing and count in both directions
 */
export interface GridParameters {
  /** Bay spacing in X direction (inches) - typical 192"-288" (16'-24') */
  spacingX: number;
  /** Bay spacing in Y direction (inches) - typical 192"-288" (16'-24') */
  spacingY: number;
  /** Number of bays in X direction (2-10) */
  countX: number;
  /** Number of bays in Y direction (2-10) */
  countY: number;
}

/**
 * Column cross-section dimensions
 * Based on standard glulam sizes
 */
export interface ColumnParameters {
  /** Column width in inches (perpendicular to X axis) */
  width: number;
  /** Column depth in inches (perpendicular to Y axis) */
  depth: number;
}

/**
 * Floor system parameters
 */
export interface FloorParameters {
  /** Number of floors (1-12 typical for mass timber) */
  count: number;
  /** Floor-to-floor height in inches (120"-168" typical, 10'-14') */
  height: number;
  /** CLT floor panel ply count (3, 5, 7, or 9) */
  plyCount: FloorPlyCount;
}

/**
 * Wall panel parameters
 */
export interface WallParameters {
  /** CLT wall panel ply count (3, 5, or 7) */
  plyCount: WallPlyCount;
  /** Whether to show exterior walls */
  enabled: boolean;
}

/**
 * Facade direction identifiers
 * North/South run along X axis, East/West run along Y axis
 */
export type FacadeDirection = 'north' | 'south' | 'east' | 'west';

/**
 * Individual window instance
 */
export interface WindowInstance {
  /** Unique identifier */
  id: string;
  /** Which facade the window is on */
  facade: FacadeDirection;
  /** Bay index along the facade (0-based) */
  bayIndex: number;
  /** Floor level (1-based, 1 = ground floor) */
  floorLevel: number;
  /** Window width in inches */
  width: number;
  /** Window height in inches */
  height: number;
  /** Horizontal offset from bay center in inches */
  offsetX: number;
  /** Vertical offset from floor level in inches (sill height) */
  offsetY: number;
}

/**
 * Window system state
 */
export interface WindowState {
  /** All window instances in the building */
  windows: WindowInstance[];
  /** Default window width for new windows (inches) */
  defaultWidth: number;
  /** Default window height for new windows (inches) */
  defaultHeight: number;
  /** Default sill height for new windows (inches) */
  defaultSillHeight: number;
}

/**
 * Display/visualization settings
 */
export interface DisplaySettings {
  /** Show dimension overlay */
  showDimensions: boolean;
  /** Show structural grid lines on ground */
  showGridLines: boolean;
}

/**
 * Root state object for all building parameters
 */
export interface BuildingParameters {
  grid: GridParameters;
  column: ColumnParameters;
  beam: BeamParameters;
  floor: FloorParameters;
  wall: WallParameters;
  windows: WindowState;
  display: DisplaySettings;
  unitSystem: UnitSystem;
}

/**
 * Calculated column position in 3D space
 * Grid indices help with identification and labeling
 */
export interface ColumnPosition {
  /** X position in world units (feet) */
  x: number;
  /** Y position in world units (feet) - vertical axis in Three.js */
  y: number;
  /** Z position in world units (feet) */
  z: number;
  /** Grid index in X direction (0-based) */
  gridIndexX: number;
  /** Grid index in Y direction (0-based) */
  gridIndexY: number;
}

/**
 * Constraints for structural grid spacing
 * Based on CLT span capacity and typical mass timber construction
 */
export const GRID_CONSTRAINTS = {
  /** Minimum bay spacing: 16 feet = 192 inches */
  MIN_SPACING_INCHES: 192,
  /** Maximum bay spacing: 24 feet = 288 inches */
  MAX_SPACING_INCHES: 288,
  /** Minimum number of bays */
  MIN_BAY_COUNT: 2,
  /** Maximum number of bays */
  MAX_BAY_COUNT: 10,
} as const;

/**
 * Constraints for floor parameters
 */
export const FLOOR_CONSTRAINTS = {
  /** Minimum floors */
  MIN_FLOORS: 1,
  /** Maximum floors (mass timber typically up to 12) */
  MAX_FLOORS: 12,
  /** Minimum floor-to-floor height: 10 feet = 120 inches */
  MIN_HEIGHT_INCHES: 120,
  /** Maximum floor-to-floor height: 14 feet = 168 inches */
  MAX_HEIGHT_INCHES: 168,
  /** Minimum slab thickness: 7 inches (5-ply CLT) */
  MIN_SLAB_INCHES: 7,
  /** Maximum slab thickness: 12 inches (7-ply CLT) */
  MAX_SLAB_INCHES: 12,
} as const;

/**
 * Constraints for window dimensions
 */
export const WINDOW_CONSTRAINTS = {
  /** Minimum window width: 3 feet = 36 inches */
  MIN_WIDTH_INCHES: 36,
  /** Maximum window width: 6 feet = 72 inches */
  MAX_WIDTH_INCHES: 72,
  /** Minimum window height: 4 feet = 48 inches */
  MIN_HEIGHT_INCHES: 48,
  /** Maximum window height: 8 feet = 96 inches */
  MAX_HEIGHT_INCHES: 96,
  /** Minimum sill height: 2.5 feet = 30 inches */
  MIN_SILL_INCHES: 30,
  /** Maximum sill height: 4 feet = 48 inches */
  MAX_SILL_INCHES: 48,
} as const;

/**
 * Standard glulam column size presets
 * Based on typical structural requirements
 */
export const COLUMN_PRESETS = {
  /** Light: 6¾" × 12" - suitable for lighter loads, shorter spans */
  LIGHT: { width: 6.75, depth: 12, label: 'Light (6¾" × 12")' },
  /** Standard: 8¾" × 14" - common for mid-range applications */
  STANDARD: { width: 8.75, depth: 14, label: 'Standard (8¾" × 14")' },
  /** Heavy: 10¾" × 18" - for heavy loads, larger spans */
  HEAVY: { width: 10.75, depth: 18, label: 'Heavy (10¾" × 18")' },
} as const;

export type ColumnPresetKey = keyof typeof COLUMN_PRESETS;

/**
 * Beam parameters for structural members spanning between columns
 */
export interface BeamParameters {
  /** Beam width in inches */
  width: number;
  /** Beam depth in inches */
  depth: number;
  /** Toggle beam visibility */
  enabled: boolean;
}

/**
 * Standard glulam beam size presets
 * Based on typical structural requirements for mass timber
 */
export const BEAM_PRESETS = {
  /** Light: 5¼" × 12" - suitable for shorter spans, lighter loads */
  LIGHT: { width: 5.25, depth: 12, label: 'Light (5¼" × 12")' },
  /** Standard: 6¾" × 16" - common for mid-range spans */
  STANDARD: { width: 6.75, depth: 16, label: 'Standard (6¾" × 16")' },
  /** Heavy: 8¾" × 20" - for longer spans, heavier loads */
  HEAVY: { width: 8.75, depth: 20, label: 'Heavy (8¾" × 20")' },
} as const;

export type BeamPresetKey = keyof typeof BEAM_PRESETS;

/**
 * CLT Floor Panel Ply Counts
 * Industry standard configurations
 */
export type FloorPlyCount = 3 | 5 | 7 | 9;

/**
 * CLT Wall Panel Ply Counts
 */
export type WallPlyCount = 3 | 5 | 7;

/**
 * Floor ply count to thickness mapping (inches)
 * Based on typical CLT manufacturer specifications
 */
export const FLOOR_PLY_THICKNESS: Record<FloorPlyCount, number> = {
  3: 4.125,   // ~4⅛" - 3-ply
  5: 6.875,   // ~6⅞" - 5-ply
  7: 9.625,   // ~9⅝" - 7-ply
  9: 12.375,  // ~12⅜" - 9-ply
};

/**
 * Wall ply count to thickness mapping (inches)
 */
export const WALL_PLY_THICKNESS: Record<WallPlyCount, number> = {
  3: 4.125,   // ~4⅛" - 3-ply
  5: 6.875,   // ~6⅞" - 5-ply
  7: 9.625,   // ~9⅝" - 7-ply
};

/**
 * Maximum recommended span for floor CLT by ply count (inches)
 * Conservative values based on typical residential/commercial loading
 */
export const FLOOR_PLY_MAX_SPAN: Record<FloorPlyCount, number> = {
  3: 144,    // 12' max span
  5: 216,    // 18' max span
  7: 264,    // 22' max span
  9: 312,    // 26' max span
};

/**
 * Structural warning severity levels
 */
export type WarningLevel = 'info' | 'warning' | 'error';

/**
 * Structural verification warning
 */
export interface StructuralWarning {
  /** Unique identifier */
  id: string;
  /** Severity level */
  level: WarningLevel;
  /** Component type that triggered the warning */
  component: 'floor' | 'beam' | 'column' | 'wall';
  /** Warning message */
  message: string;
  /** Optional recommendation for fixing the issue */
  recommendation?: string;
}

/**
 * Default building parameters for initial state
 * 3×4 bay grid with 20' spacing, standard columns, 1 floor
 * Starts with walls OFF to show structural system clearly
 */
export const DEFAULT_BUILDING_PARAMETERS: BuildingParameters = {
  grid: {
    spacingX: 240, // 20 feet in inches
    spacingY: 240, // 20 feet in inches
    countX: 3,     // 3 bays = 4 column lines in X
    countY: 4,     // 4 bays = 5 column lines in Y
  },
  column: {
    width: COLUMN_PRESETS.STANDARD.width,
    depth: COLUMN_PRESETS.STANDARD.depth,
  },
  beam: {
    width: BEAM_PRESETS.STANDARD.width,
    depth: BEAM_PRESETS.STANDARD.depth,
    enabled: true,
  },
  floor: {
    count: 1,      // 1 story (better starting view)
    height: 144,   // 12 feet floor-to-floor
    plyCount: 7,   // 7-ply CLT (~9⅝" thick)
  },
  wall: {
    plyCount: 5,   // 5-ply CLT (~6⅞" thick)
    enabled: false, // Start with walls OFF to show structure
  },
  windows: {
    windows: [],
    defaultWidth: 48,     // 4 feet
    defaultHeight: 72,    // 6 feet
    defaultSillHeight: 36, // 3 feet
  },
  display: {
    showDimensions: true,
    showGridLines: true,
  },
  unitSystem: 'imperial',
};

/**
 * Material color palette for mass timber visualization
 */
export const WOOD_COLORS = {
  /** Douglas Fir - warm reddish-brown */
  DOUGLAS_FIR: '#D4A574',
  /** Spruce - lighter tan */
  SPRUCE: '#C19A6B',
  /** CLT edge - slightly darker for lamination visibility */
  CLT_EDGE: '#B8956A',
  /** Column highlight - for selection states */
  HIGHLIGHT: '#E8C49A',
} as const;
