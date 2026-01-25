/**
 * WallPanels Component
 *
 * Renders CLT exterior wall panels on building perimeter.
 * Walls are placed between columns on all four facades.
 * Uses CSG-style approach: solid walls with window openings cut out.
 */

import { useMemo } from 'react';
import * as THREE from 'three';
import type {
  GridParameters,
  FloorParameters,
  WallParameters,
  WindowState,
  FacadeDirection,
} from '../types/building';
import { inchesToWorld } from '../utils/units';
import { WOOD_COLORS } from '../types/building';
import { getWallThickness, getFloorThickness } from '../utils/structural';

interface WallPanelsProps {
  grid: GridParameters;
  floor: FloorParameters;
  wall: WallParameters;
  windows: WindowState;
  onWallClick?: (facade: FacadeDirection, bayIndex: number, floorLevel: number) => void;
}

interface WallSegment {
  position: [number, number, number];
  size: [number, number, number];
  rotation: number;
  facade: FacadeDirection;
  bayIndex: number;
  floorLevel: number;
}

export function WallPanels({ grid, floor, wall, windows, onWallClick }: WallPanelsProps) {
  // Calculate dimensions in world units
  // Thickness derived from ply count using industry-standard CLT thicknesses
  const wallThickness = useMemo(() => inchesToWorld(getWallThickness(wall.plyCount)), [wall.plyCount]);
  const floorHeight = useMemo(() => inchesToWorld(floor.height), [floor.height]);
  const slabThickness = useMemo(() => inchesToWorld(getFloorThickness(floor.plyCount)), [floor.plyCount]);
  const spacingX = useMemo(() => inchesToWorld(grid.spacingX), [grid.spacingX]);
  const spacingY = useMemo(() => inchesToWorld(grid.spacingY), [grid.spacingY]);

  // Building footprint
  const totalX = grid.countX * spacingX;
  const totalZ = grid.countY * spacingY;
  const offsetX = -totalX / 2;
  const offsetZ = -totalZ / 2;

  // Wall height (floor-to-floor minus slab)
  const wallHeight = floorHeight - slabThickness;

  // Generate wall segments for all facades and floors
  const wallSegments = useMemo(() => {
    const segments: WallSegment[] = [];

    for (let floorLevel = 1; floorLevel <= floor.count; floorLevel++) {
      const baseY = (floorLevel - 1) * floorHeight + slabThickness / 2;
      const centerY = baseY + wallHeight / 2;

      // North facade (positive Z, runs along X axis)
      for (let bay = 0; bay < grid.countX; bay++) {
        const centerX = offsetX + bay * spacingX + spacingX / 2;
        segments.push({
          position: [centerX, centerY, totalZ / 2 + wallThickness / 2],
          size: [spacingX, wallHeight, wallThickness],
          rotation: 0,
          facade: 'north',
          bayIndex: bay,
          floorLevel,
        });
      }

      // South facade (negative Z, runs along X axis)
      for (let bay = 0; bay < grid.countX; bay++) {
        const centerX = offsetX + bay * spacingX + spacingX / 2;
        segments.push({
          position: [centerX, centerY, -totalZ / 2 - wallThickness / 2],
          size: [spacingX, wallHeight, wallThickness],
          rotation: 0,
          facade: 'south',
          bayIndex: bay,
          floorLevel,
        });
      }

      // East facade (positive X, runs along Z axis)
      for (let bay = 0; bay < grid.countY; bay++) {
        const centerZ = offsetZ + bay * spacingY + spacingY / 2;
        segments.push({
          position: [totalX / 2 + wallThickness / 2, centerY, centerZ],
          size: [wallThickness, wallHeight, spacingY],
          rotation: 0,
          facade: 'east',
          bayIndex: bay,
          floorLevel,
        });
      }

      // West facade (negative X, runs along Z axis)
      for (let bay = 0; bay < grid.countY; bay++) {
        const centerZ = offsetZ + bay * spacingY + spacingY / 2;
        segments.push({
          position: [-totalX / 2 - wallThickness / 2, centerY, centerZ],
          size: [wallThickness, wallHeight, spacingY],
          rotation: 0,
          facade: 'west',
          bayIndex: bay,
          floorLevel,
        });
      }
    }

    return segments;
  }, [
    grid.countX,
    grid.countY,
    floor.count,
    spacingX,
    spacingY,
    floorHeight,
    wallHeight,
    wallThickness,
    slabThickness,
    offsetX,
    offsetZ,
    totalX,
    totalZ,
  ]);

  // Check if a wall segment has a window
  const hasWindow = (facade: FacadeDirection, bayIndex: number, floorLevel: number) => {
    return windows.windows.some(
      (w) => w.facade === facade && w.bayIndex === bayIndex && w.floorLevel === floorLevel
    );
  };

  // Get window for a specific location
  const getWindow = (facade: FacadeDirection, bayIndex: number, floorLevel: number) => {
    return windows.windows.find(
      (w) => w.facade === facade && w.bayIndex === bayIndex && w.floorLevel === floorLevel
    );
  };

  if (!wall.enabled) return null;

  return (
    <group>
      {wallSegments.map((segment, index) => {
        const windowData = getWindow(segment.facade, segment.bayIndex, segment.floorLevel);
        const windowWidth = windowData ? inchesToWorld(windowData.width) : 0;
        const windowHeight = windowData ? inchesToWorld(windowData.height) : 0;
        const sillHeight = windowData ? inchesToWorld(windowData.offsetY) : 0;

        return (
          <group key={index}>
            {/* Main wall panel */}
            <mesh
              position={segment.position}
              onClick={(e) => {
                e.stopPropagation();
                onWallClick?.(segment.facade, segment.bayIndex, segment.floorLevel);
              }}
            >
              <boxGeometry args={segment.size} />
              <meshStandardMaterial
                color={WOOD_COLORS.CLT_EDGE}
                roughness={0.85}
                metalness={0}
              />
            </mesh>

            {/* Window opening (rendered as dark inset if window exists) */}
            {windowData && (
              <mesh
                position={[
                  segment.position[0] + (segment.facade === 'east' ? 0.01 : segment.facade === 'west' ? -0.01 : 0),
                  segment.position[1] - wallHeight / 2 + sillHeight + windowHeight / 2,
                  segment.position[2] + (segment.facade === 'north' ? 0.01 : segment.facade === 'south' ? -0.01 : 0),
                ]}
              >
                <boxGeometry
                  args={[
                    segment.facade === 'east' || segment.facade === 'west'
                      ? wallThickness + 0.02
                      : windowWidth,
                    windowHeight,
                    segment.facade === 'north' || segment.facade === 'south'
                      ? wallThickness + 0.02
                      : windowWidth,
                  ]}
                />
                <meshStandardMaterial color="#1a1a2e" roughness={0.1} metalness={0.3} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
