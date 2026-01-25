/**
 * BeamSystem Component
 *
 * Renders structural glulam beams spanning between columns using InstancedMesh.
 * Beams run in both X and Y directions at each floor level.
 * Positioned just below the floor slab at the top of each story.
 */

import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import type { GridParameters, FloorParameters, BeamParameters } from '../types/building';
import { inchesToWorld } from '../utils/units';
import { WOOD_COLORS } from '../types/building';
import { getFloorThickness } from '../utils/structural';

interface BeamSystemProps {
  grid: GridParameters;
  floor: FloorParameters;
  beam: BeamParameters;
}

interface BeamInstance {
  position: [number, number, number];
  length: number;
  direction: 'x' | 'z';
}

export function BeamSystem({ grid, floor, beam }: BeamSystemProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  // Convert beam dimensions to world units (feet)
  const beamDimensions = useMemo(() => ({
    width: inchesToWorld(beam.width),
    depth: inchesToWorld(beam.depth),
  }), [beam.width, beam.depth]);

  // Get floor slab thickness for positioning beams below slabs
  const slabThickness = useMemo(() => {
    return inchesToWorld(getFloorThickness(floor.plyCount));
  }, [floor.plyCount]);

  // Floor height in world units
  const floorHeight = useMemo(() => {
    return inchesToWorld(floor.height);
  }, [floor.height]);

  // Grid spacing in world units
  const spacingX = useMemo(() => inchesToWorld(grid.spacingX), [grid.spacingX]);
  const spacingY = useMemo(() => inchesToWorld(grid.spacingY), [grid.spacingY]);

  // Total building footprint
  const totalX = grid.countX * spacingX;
  const totalZ = grid.countY * spacingY;

  // Generate all beam instances
  const beamInstances = useMemo(() => {
    const instances: BeamInstance[] = [];

    for (let floorLevel = 1; floorLevel <= floor.count; floorLevel++) {
      // Y position: top of floor minus slab thickness minus half beam depth
      // This places the beam just below the floor slab
      const yPos = floorLevel * floorHeight - slabThickness - beamDimensions.depth / 2;

      // X-direction beams (spanning along X axis)
      // Run at each Y grid line (countY + 1 column lines)
      for (let yi = 0; yi <= grid.countY; yi++) {
        const zPos = -totalZ / 2 + yi * spacingY;

        // Create beams for each bay span in X direction
        for (let xi = 0; xi < grid.countX; xi++) {
          const xPos = -totalX / 2 + xi * spacingX + spacingX / 2;
          instances.push({
            position: [xPos, yPos, zPos],
            length: spacingX,
            direction: 'x',
          });
        }
      }

      // Z-direction beams (spanning along Z axis)
      // Run at each X grid line (countX + 1 column lines)
      for (let xi = 0; xi <= grid.countX; xi++) {
        const xPos = -totalX / 2 + xi * spacingX;

        // Create beams for each bay span in Z direction
        for (let zi = 0; zi < grid.countY; zi++) {
          const zPos = -totalZ / 2 + zi * spacingY + spacingY / 2;
          instances.push({
            position: [xPos, yPos, zPos],
            length: spacingY,
            direction: 'z',
          });
        }
      }
    }

    return instances;
  }, [
    floor.count,
    floorHeight,
    slabThickness,
    beamDimensions.depth,
    grid.countX,
    grid.countY,
    spacingX,
    spacingY,
    totalX,
    totalZ,
  ]);

  // Update instance matrices
  useEffect(() => {
    if (!meshRef.current) return;

    const mesh = meshRef.current;
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();

    beamInstances.forEach((beam, index) => {
      position.set(beam.position[0], beam.position[1], beam.position[2]);

      // Beams start as X-oriented (length along X), rotate for Z direction
      if (beam.direction === 'z') {
        quaternion.setFromEuler(new THREE.Euler(0, Math.PI / 2, 0));
        scale.set(beam.length, beamDimensions.depth, beamDimensions.width);
      } else {
        quaternion.identity();
        scale.set(beam.length, beamDimensions.depth, beamDimensions.width);
      }

      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [beamInstances, beamDimensions]);

  // Calculate max possible beam instances
  // X beams: (countY + 1) lines × countX bays × floors
  // Z beams: (countX + 1) lines × countY bays × floors
  // Max: 11 × 10 × 12 + 11 × 10 × 12 = 2640
  const maxInstances = 2700;

  if (!beam.enabled) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, maxInstances]}
      count={beamInstances.length}
      frustumCulled={false}
    >
      {/* Use unit box, scale via instance matrix */}
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={WOOD_COLORS.DOUGLAS_FIR}
        roughness={0.75}
        metalness={0}
      />
    </instancedMesh>
  );
}
