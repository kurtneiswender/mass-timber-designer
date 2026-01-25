/**
 * BuildingModel Component
 *
 * Container for all 3D building geometry.
 * Groups columns, floors, walls, and windows.
 */

import { useMemo } from 'react';
import * as THREE from 'three';
import type { BuildingParameters, FacadeDirection } from '../types/building';
import { ColumnGrid } from './ColumnGrid';
import { FloorPlates } from './FloorPlates';
import { WallPanels } from './WallPanels';
import { BeamSystem } from './BeamSystem';
import { DimensionOverlay } from './DimensionOverlay';
import { generateGridLines } from '../utils/geometry';
import { inchesToWorld } from '../utils/units';

interface BuildingModelProps {
  params: BuildingParameters;
  onWallClick?: (facade: FacadeDirection, bayIndex: number, floorLevel: number) => void;
}

export function BuildingModel({ params, onWallClick }: BuildingModelProps) {
  const { grid, column, beam, floor, wall, windows, display, unitSystem } = params;

  // Generate grid line geometry for visual reference
  const gridLineGeometry = useMemo(() => {
    const { xLines, zLines } = generateGridLines(grid);
    const spacingXWorld = inchesToWorld(grid.spacingX);
    const spacingZWorld = inchesToWorld(grid.spacingY);
    const totalX = grid.countX * spacingXWorld;
    const totalZ = grid.countY * spacingZWorld;

    // Create line segments for grid
    const points: THREE.Vector3[] = [];

    // Lines parallel to Z axis (at each X position)
    xLines.forEach((x) => {
      points.push(new THREE.Vector3(x, 0.01, -totalZ / 2));
      points.push(new THREE.Vector3(x, 0.01, totalZ / 2));
    });

    // Lines parallel to X axis (at each Z position)
    zLines.forEach((z) => {
      points.push(new THREE.Vector3(-totalX / 2, 0.01, z));
      points.push(new THREE.Vector3(totalX / 2, 0.01, z));
    });

    return new THREE.BufferGeometry().setFromPoints(points);
  }, [grid.spacingX, grid.spacingY, grid.countX, grid.countY]);

  return (
    <group>
      {/* Structural column grid */}
      <ColumnGrid grid={grid} column={column} floor={floor} />

      {/* CLT floor plates */}
      <FloorPlates grid={grid} floor={floor} />

      {/* Structural beams between columns */}
      <BeamSystem grid={grid} floor={floor} beam={beam} />

      {/* Exterior wall panels */}
      <WallPanels
        grid={grid}
        floor={floor}
        wall={wall}
        windows={windows}
        onWallClick={onWallClick}
      />

      {/* Dimension overlay */}
      <DimensionOverlay
        grid={grid}
        floor={floor}
        unitSystem={unitSystem}
        visible={display.showDimensions}
      />

      {/* Grid reference lines on ground plane */}
      {display.showGridLines && (
        <lineSegments geometry={gridLineGeometry}>
          <lineBasicMaterial color={0x666666} opacity={0.4} transparent />
        </lineSegments>
      )}
    </group>
  );
}
