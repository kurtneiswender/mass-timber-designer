/**
 * Structural Utilities
 *
 * Provides thickness calculations from ply counts and structural verification logic.
 * All dimensions in inches unless otherwise noted.
 */

import type {
  FloorPlyCount,
  WallPlyCount,
  StructuralWarning,
  BuildingParameters,
} from '../types/building';
import {
  FLOOR_PLY_THICKNESS,
  WALL_PLY_THICKNESS,
  FLOOR_PLY_MAX_SPAN,
} from '../types/building';

/**
 * Get floor slab thickness in inches from ply count
 */
export function getFloorThickness(plyCount: FloorPlyCount): number {
  return FLOOR_PLY_THICKNESS[plyCount];
}

/**
 * Get wall panel thickness in inches from ply count
 */
export function getWallThickness(plyCount: WallPlyCount): number {
  return WALL_PLY_THICKNESS[plyCount];
}

/**
 * Get maximum recommended span for a floor ply configuration (inches)
 */
export function getFloorMaxSpan(plyCount: FloorPlyCount): number {
  return FLOOR_PLY_MAX_SPAN[plyCount];
}

/**
 * Check if a floor span exceeds the recommended maximum for the ply count
 */
export function isFloorSpanExceeded(spanInches: number, plyCount: FloorPlyCount): boolean {
  return spanInches > FLOOR_PLY_MAX_SPAN[plyCount];
}

/**
 * Calculate recommended beam depth based on span
 * Rule of thumb: L/d ratio of 16-20 for glulam beams
 * @param spanInches - Beam span in inches
 * @returns Recommended minimum beam depth in inches
 */
export function getRecommendedBeamDepth(spanInches: number): number {
  // Using L/d = 18 as a middle-ground value
  return spanInches / 18;
}

/**
 * Check if beam depth is adequate for the span
 * @param spanInches - Beam span in inches
 * @param beamDepth - Actual beam depth in inches
 * @returns true if beam is undersized
 */
export function isBeamUndersized(spanInches: number, beamDepth: number): boolean {
  const recommendedDepth = getRecommendedBeamDepth(spanInches);
  return beamDepth < recommendedDepth;
}

/**
 * Check column slenderness (height-to-width ratio)
 * Mass timber columns should generally have slenderness ratio < 25
 * @param heightInches - Column height (floor-to-floor × floor count)
 * @param minDimension - Smallest column cross-section dimension
 * @returns true if column is too slender
 */
export function isColumnTooSlender(heightInches: number, minDimension: number): boolean {
  const slendernessRatio = heightInches / minDimension;
  // Single floor slenderness - check per floor height
  return slendernessRatio > 25;
}

/**
 * Generate all structural warnings for current building parameters
 */
export function generateStructuralWarnings(params: BuildingParameters): StructuralWarning[] {
  const warnings: StructuralWarning[] = [];
  const { grid, floor, beam, column } = params;

  // Check floor span in X direction
  if (isFloorSpanExceeded(grid.spacingX, floor.plyCount)) {
    const maxSpan = FLOOR_PLY_MAX_SPAN[floor.plyCount];
    warnings.push({
      id: 'floor-span-x',
      level: 'error',
      component: 'floor',
      message: `X-direction bay spacing (${Math.round(grid.spacingX / 12)}') exceeds ${floor.plyCount}-ply CLT max span (${Math.round(maxSpan / 12)}')`,
      recommendation: `Increase floor ply count or reduce X-direction bay spacing to ${Math.round(maxSpan / 12)}' or less`,
    });
  }

  // Check floor span in Y direction
  if (isFloorSpanExceeded(grid.spacingY, floor.plyCount)) {
    const maxSpan = FLOOR_PLY_MAX_SPAN[floor.plyCount];
    warnings.push({
      id: 'floor-span-y',
      level: 'error',
      component: 'floor',
      message: `Y-direction bay spacing (${Math.round(grid.spacingY / 12)}') exceeds ${floor.plyCount}-ply CLT max span (${Math.round(maxSpan / 12)}')`,
      recommendation: `Increase floor ply count or reduce Y-direction bay spacing to ${Math.round(maxSpan / 12)}' or less`,
    });
  }

  // Check beam depth for X-direction beams (spanning in X)
  if (beam.enabled && isBeamUndersized(grid.spacingX, beam.depth)) {
    const recommendedDepth = Math.ceil(getRecommendedBeamDepth(grid.spacingX));
    warnings.push({
      id: 'beam-depth-x',
      level: 'warning',
      component: 'beam',
      message: `Beam depth (${beam.depth}") may be undersized for ${Math.round(grid.spacingX / 12)}' X-span`,
      recommendation: `Consider increasing beam depth to ${recommendedDepth}" or greater`,
    });
  }

  // Check beam depth for Y-direction beams (spanning in Y)
  if (beam.enabled && isBeamUndersized(grid.spacingY, beam.depth)) {
    const recommendedDepth = Math.ceil(getRecommendedBeamDepth(grid.spacingY));
    warnings.push({
      id: 'beam-depth-y',
      level: 'warning',
      component: 'beam',
      message: `Beam depth (${beam.depth}") may be undersized for ${Math.round(grid.spacingY / 12)}' Y-span`,
      recommendation: `Consider increasing beam depth to ${recommendedDepth}" or greater`,
    });
  }

  // Check column slenderness (per-floor height)
  const minColumnDimension = Math.min(column.width, column.depth);
  if (isColumnTooSlender(floor.height, minColumnDimension)) {
    const slendernessRatio = Math.round(floor.height / minColumnDimension);
    warnings.push({
      id: 'column-slenderness',
      level: 'warning',
      component: 'column',
      message: `Column slenderness ratio (${slendernessRatio}) exceeds recommended limit of 25`,
      recommendation: 'Increase column dimensions or reduce floor-to-floor height',
    });
  }

  return warnings;
}

/**
 * Get the highest severity level from a list of warnings
 */
export function getHighestWarningLevel(warnings: StructuralWarning[]): 'none' | 'info' | 'warning' | 'error' {
  if (warnings.length === 0) return 'none';
  if (warnings.some(w => w.level === 'error')) return 'error';
  if (warnings.some(w => w.level === 'warning')) return 'warning';
  return 'info';
}
