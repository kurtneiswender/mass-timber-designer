/**
 * FloorPlates Component
 *
 * Renders CLT floor slabs at each level using InstancedMesh.
 * Floor plates span the full structural grid footprint.
 */

import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import type { GridParameters, FloorParameters } from '../types/building';
import { inchesToWorld } from '../utils/units';
import { WOOD_COLORS } from '../types/building';
import { getFloorThickness } from '../utils/structural';

interface FloorPlatesProps {
  grid: GridParameters;
  floor: FloorParameters;
}

export function FloorPlates({ grid, floor }: FloorPlatesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  // Calculate floor plate dimensions in world units (feet)
  // Thickness derived from ply count using industry-standard CLT thicknesses
  const plateDimensions = useMemo(() => {
    const lengthX = inchesToWorld(grid.countX * grid.spacingX);
    const lengthZ = inchesToWorld(grid.countY * grid.spacingY);
    const thickness = inchesToWorld(getFloorThickness(floor.plyCount));
    return { lengthX, lengthZ, thickness };
  }, [grid.countX, grid.countY, grid.spacingX, grid.spacingY, floor.plyCount]);

  // Floor height in world units
  const floorHeight = useMemo(() => {
    return inchesToWorld(floor.height);
  }, [floor.height]);

  // Generate floor positions (at top of each story)
  const floorPositions = useMemo(() => {
    const positions: number[] = [];
    for (let i = 1; i <= floor.count; i++) {
      // Position floor slab at top of each story
      // Subtract half slab thickness so top of slab aligns with floor level
      positions.push(i * floorHeight - plateDimensions.thickness / 2);
    }
    return positions;
  }, [floor.count, floorHeight, plateDimensions.thickness]);

  // Update instance matrices
  useEffect(() => {
    if (!meshRef.current) return;

    const mesh = meshRef.current;
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);

    floorPositions.forEach((y, index) => {
      // Center floor plate on origin (matches column grid centering)
      position.set(0, y, 0);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [floorPositions, plateDimensions]);

  // Maximum floors supported
  const maxInstances = 12;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, maxInstances]}
      count={floor.count}
      frustumCulled={false}
    >
      <boxGeometry args={[plateDimensions.lengthX, plateDimensions.thickness, plateDimensions.lengthZ]} />
      <meshStandardMaterial
        color={WOOD_COLORS.SPRUCE}
        roughness={0.7}
        metalness={0}
      />
    </instancedMesh>
  );
}
