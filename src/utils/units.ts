/**
 * Unit Conversion Utilities
 *
 * Internal storage: inches (for precision)
 * Display: feet (imperial) or meters (metric)
 * 3D world: feet (1 world unit = 1 foot)
 */

import type { UnitSystem } from '../types/building';

// Conversion constants
const INCHES_PER_FOOT = 12;
const INCHES_PER_METER = 39.3701;

/**
 * Convert inches to feet
 */
export function inchesToFeet(inches: number): number {
  return inches / INCHES_PER_FOOT;
}

/**
 * Convert feet to inches
 */
export function feetToInches(feet: number): number {
  return feet * INCHES_PER_FOOT;
}

/**
 * Convert inches to meters
 */
export function inchesToMeters(inches: number): number {
  return inches / INCHES_PER_METER;
}

/**
 * Convert meters to inches
 */
export function metersToInches(meters: number): number {
  return meters * INCHES_PER_METER;
}

/**
 * Convert inches to world units (feet)
 * Used for 3D positioning
 */
export function inchesToWorld(inches: number): number {
  return inchesToFeet(inches);
}

/**
 * Convert world units (feet) to inches
 */
export function worldToInches(worldUnits: number): number {
  return feetToInches(worldUnits);
}

/**
 * Format a dimension in inches for display
 * Returns string with appropriate unit label
 */
export function formatDimension(
  inches: number,
  unitSystem: UnitSystem,
  decimals: number = 1
): string {
  if (unitSystem === 'imperial') {
    const feet = inchesToFeet(inches);
    return `${feet.toFixed(decimals)}'`;
  } else {
    const meters = inchesToMeters(inches);
    return `${meters.toFixed(decimals)}m`;
  }
}

/**
 * Format a dimension for display with feet and inches (e.g., 20'-6")
 * Only used for imperial system
 */
export function formatFeetInches(inches: number): string {
  const totalFeet = Math.floor(inches / INCHES_PER_FOOT);
  const remainingInches = Math.round(inches % INCHES_PER_FOOT);

  if (remainingInches === 0) {
    return `${totalFeet}'-0"`;
  }
  return `${totalFeet}'-${remainingInches}"`;
}

/**
 * Parse a feet-inches string (e.g., "20'-6"") to inches
 */
export function parseFeetInches(input: string): number | null {
  // Match patterns like "20'-6"", "20'", "20", "6""
  const feetInchesMatch = input.match(/^(\d+)'-(\d+)"?$/);
  if (feetInchesMatch) {
    const feet = parseInt(feetInchesMatch[1], 10);
    const inches = parseInt(feetInchesMatch[2], 10);
    return feet * INCHES_PER_FOOT + inches;
  }

  const feetOnlyMatch = input.match(/^(\d+)'?$/);
  if (feetOnlyMatch) {
    return parseInt(feetOnlyMatch[1], 10) * INCHES_PER_FOOT;
  }

  const inchesOnlyMatch = input.match(/^(\d+)"$/);
  if (inchesOnlyMatch) {
    return parseInt(inchesOnlyMatch[1], 10);
  }

  return null;
}

/**
 * Get the display value for a spacing slider
 * Converts internal inches to display units
 */
export function getSpacingDisplayValue(
  inches: number,
  unitSystem: UnitSystem
): number {
  if (unitSystem === 'imperial') {
    return inchesToFeet(inches);
  }
  return inchesToMeters(inches);
}

/**
 * Convert display value back to internal inches
 */
export function displayValueToInches(
  value: number,
  unitSystem: UnitSystem
): number {
  if (unitSystem === 'imperial') {
    return feetToInches(value);
  }
  return metersToInches(value);
}

/**
 * Get the unit label for the current system
 */
export function getUnitLabel(unitSystem: UnitSystem): string {
  return unitSystem === 'imperial' ? 'ft' : 'm';
}

/**
 * Get slider range for spacing based on unit system
 */
export function getSpacingRange(unitSystem: UnitSystem): {
  min: number;
  max: number;
  step: number;
} {
  if (unitSystem === 'imperial') {
    return { min: 16, max: 24, step: 1 }; // feet
  }
  // Metric: ~4.9m to ~7.3m
  return { min: 4.8, max: 7.4, step: 0.1 };
}
