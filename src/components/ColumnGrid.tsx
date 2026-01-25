/**
 * ColumnGrid Component
 *
 * Renders structural columns using InstancedMesh for performance.
 * Single draw call for all columns regardless of grid size.
 * Columns span full building height (all floors).
 */

import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import type { GridParameters, ColumnParameters, FloorParameters } from '../types/building';
import { generateColumnPositions, getColumnWorldDimensions } from '../utils/geometry';
import { inchesToWorld } from '../utils/units';
import { WOOD_COLORS } from '../types/building';

interface ColumnGridProps {
  grid: GridParameters;
  column: ColumnParameters;
  floor: FloorParameters;
}

export function ColumnGrid({ grid, column, floor }: ColumnGridProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  // Calculate total building height in world units (feet)
  const buildingHeight = useMemo(() => {
    return inchesToWorld(floor.count * floor.height);
  }, [floor.count, floor.height]);

  // Generate column positions when grid parameters change
  const positions = useMemo(() => {
    return generateColumnPositions(grid);
  }, [grid.spacingX, grid.spacingY, grid.countX, grid.countY]);

  // Get column dimensions in world units
  const columnDimensions = useMemo(() => {
    return getColumnWorldDimensions(column);
  }, [column.width, column.depth]);

  // Update instance matrices when positions or dimensions change
  useEffect(() => {
    if (!meshRef.current) return;

    const mesh = meshRef.current;
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);

    positions.forEach((pos, index) => {
      // Position column with center at grid intersection
      // Y offset so bottom of column sits at y=0
      position.set(pos.x, buildingHeight / 2, pos.z);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [positions, buildingHeight]);

  // Maximum possible columns (10x10 grid = 11x11 = 121)
  const maxInstances = 121;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, maxInstances]}
      count={positions.length}
      frustumCulled={false}
    >
      <boxGeometry args={[columnDimensions.width, buildingHeight, columnDimensions.depth]} />
      <meshStandardMaterial
        color={WOOD_COLORS.DOUGLAS_FIR}
        roughness={0.8}
        metalness={0}
      />
    </instancedMesh>
  );
}
