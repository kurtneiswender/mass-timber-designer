/**
 * Geometry Calculation Utilities
 *
 * Functions for generating building geometry from parameters
 */

import type { GridParameters, ColumnParameters, ColumnPosition } from '../types/building';
import { inchesToWorld } from './units';

/**
 * Generate column positions for a structural grid
 *
 * Grid is centered on origin (0, 0, 0)
 * Columns placed at grid intersections: (countX + 1) × (countY + 1) total
 *
 * @param grid - Grid spacing and bay count parameters
 * @returns Array of column positions in world coordinates (feet)
 */
export function generateColumnPositions(grid: GridParameters): ColumnPosition[] {
  const positions: ColumnPosition[] = [];

  // Number of column lines = bays + 1
  const columnsX = grid.countX + 1;
  const columnsY = grid.countY + 1;

  // Convert spacing from inches to world units (feet)
  const spacingXWorld = inchesToWorld(grid.spacingX);
  const spacingYWorld = inchesToWorld(grid.spacingY);

  // Calculate total grid dimensions
  const totalX = grid.countX * spacingXWorld;
  const totalZ = grid.countY * spacingYWorld;

  // Offset to center grid on origin
  const offsetX = -totalX / 2;
  const offsetZ = -totalZ / 2;

  // Generate column positions at each grid intersection
  for (let i = 0; i < columnsX; i++) {
    for (let j = 0; j < columnsY; j++) {
      positions.push({
        x: offsetX + i * spacingXWorld,
        y: 0, // Base of column at ground level
        z: offsetZ + j * spacingYWorld,
        gridIndexX: i,
        gridIndexY: j,
      });
    }
  }

  return positions;
}

/**
 * Get column dimensions in world units (feet)
 *
 * @param column - Column parameters in inches
 * @returns Width and depth in feet
 */
export function getColumnWorldDimensions(column: ColumnParameters): {
  width: number;
  depth: number;
} {
  return {
    width: inchesToWorld(column.width),
    depth: inchesToWorld(column.depth),
  };
}

/**
 * Calculate total building footprint dimensions
 *
 * @param grid - Grid parameters
 * @returns Building dimensions in inches
 */
export function getBuildingFootprint(grid: GridParameters): {
  lengthX: number;
  lengthY: number;
} {
  return {
    lengthX: grid.countX * grid.spacingX,
    lengthY: grid.countY * grid.spacingY,
  };
}

/**
 * Get total number of columns in the grid
 *
 * @param grid - Grid parameters
 * @returns Total column count
 */
export function getTotalColumnCount(grid: GridParameters): number {
  return (grid.countX + 1) * (grid.countY + 1);
}

/**
 * Generate grid line positions for visual reference
 *
 * @param grid - Grid parameters
 * @returns Arrays of X and Z positions for grid lines
 */
export function generateGridLines(grid: GridParameters): {
  xLines: number[];
  zLines: number[];
} {
  const spacingXWorld = inchesToWorld(grid.spacingX);
  const spacingZWorld = inchesToWorld(grid.spacingY);

  const totalX = grid.countX * spacingXWorld;
  const totalZ = grid.countY * spacingZWorld;

  const offsetX = -totalX / 2;
  const offsetZ = -totalZ / 2;

  const xLines: number[] = [];
  const zLines: number[] = [];

  // X direction grid lines
  for (let i = 0; i <= grid.countX; i++) {
    xLines.push(offsetX + i * spacingXWorld);
  }

  // Z direction grid lines
  for (let j = 0; j <= grid.countY; j++) {
    zLines.push(offsetZ + j * spacingZWorld);
  }

  return { xLines, zLines };
}

/**
 * Check if spacing is within valid range for mass timber
 *
 * @param spacingInches - Bay spacing in inches
 * @returns True if spacing is valid
 */
export function isValidSpacing(spacingInches: number): boolean {
  const minSpacing = 192; // 16 feet
  const maxSpacing = 288; // 24 feet
  return spacingInches >= minSpacing && spacingInches <= maxSpacing;
}

/**
 * Clamp a value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
