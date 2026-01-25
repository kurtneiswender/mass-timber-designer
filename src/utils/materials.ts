/**
 * Three.js Material Definitions
 *
 * Material factory functions for mass timber visualization
 */

import * as THREE from 'three';
import { WOOD_COLORS } from '../types/building';

/**
 * Create the primary column material
 * Douglas Fir appearance with subtle shading
 */
export function createColumnMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: WOOD_COLORS.DOUGLAS_FIR,
    roughness: 0.8,
    metalness: 0.0,
    flatShading: false,
  });
}

/**
 * Create material for floor plates (CLT)
 * Slightly different tone to differentiate from columns
 */
export function createFloorMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: WOOD_COLORS.SPRUCE,
    roughness: 0.7,
    metalness: 0.0,
    flatShading: false,
  });
}

/**
 * Create material for CLT edge visibility
 * Darker tone to show lamination layers
 */
export function createCLTEdgeMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: WOOD_COLORS.CLT_EDGE,
    roughness: 0.9,
    metalness: 0.0,
    flatShading: false,
  });
}

/**
 * Create highlight material for interactive elements
 */
export function createHighlightMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: WOOD_COLORS.HIGHLIGHT,
    roughness: 0.6,
    metalness: 0.1,
    flatShading: false,
  });
}

/**
 * Create grid line material
 * Subtle visual reference for structural grid
 */
export function createGridLineMaterial(): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({
    color: 0x888888,
    opacity: 0.5,
    transparent: true,
  });
}

/**
 * Create ground plane material
 * Neutral background that doesn't compete with building
 */
export function createGroundMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0xf0f0f0,
    roughness: 1.0,
    metalness: 0.0,
  });
}

/**
 * Convert hex color string to Three.js Color
 */
export function hexToThreeColor(hex: string): THREE.Color {
  return new THREE.Color(hex);
}

/**
 * Shared column material instance for instanced rendering
 * Created once and reused for performance
 */
let sharedColumnMaterial: THREE.MeshStandardMaterial | null = null;

export function getSharedColumnMaterial(): THREE.MeshStandardMaterial {
  if (!sharedColumnMaterial) {
    sharedColumnMaterial = createColumnMaterial();
  }
  return sharedColumnMaterial;
}

/**
 * Dispose of shared materials on cleanup
 */
export function disposeSharedMaterials(): void {
  if (sharedColumnMaterial) {
    sharedColumnMaterial.dispose();
    sharedColumnMaterial = null;
  }
}
