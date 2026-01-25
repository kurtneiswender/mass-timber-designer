/**
 * DimensionOverlay Component
 *
 * Displays dimension lines and labels in 3D space.
 * Shows building footprint and height dimensions.
 */

import { useMemo } from 'react';
import { Html, Line } from '@react-three/drei';
import type { GridParameters, FloorParameters, UnitSystem } from '../types/building';
import { inchesToWorld, formatDimension } from '../utils/units';

interface DimensionOverlayProps {
  grid: GridParameters;
  floor: FloorParameters;
  unitSystem: UnitSystem;
  visible: boolean;
}

export function DimensionOverlay({ grid, floor, unitSystem, visible }: DimensionOverlayProps) {
  // Calculate dimensions in world units
  const dimensions = useMemo(() => {
    const spacingX = inchesToWorld(grid.spacingX);
    const spacingY = inchesToWorld(grid.spacingY);
    const totalX = grid.countX * spacingX;
    const totalZ = grid.countY * spacingY;
    const totalHeight = inchesToWorld(floor.count * floor.height);
    const floorHeight = inchesToWorld(floor.height);

    return {
      totalX,
      totalZ,
      totalHeight,
      floorHeight,
      spacingX,
      spacingY,
      // Raw inches for formatting
      totalXInches: grid.countX * grid.spacingX,
      totalZInches: grid.countY * grid.spacingY,
      totalHeightInches: floor.count * floor.height,
      floorHeightInches: floor.height,
      spacingXInches: grid.spacingX,
      spacingYInches: grid.spacingY,
    };
  }, [grid, floor]);

  if (!visible) return null;

  const offset = 3; // Offset from building edge
  const tickSize = 1;

  return (
    <group>
      {/* X Direction (Width) - along positive Z edge */}
      <group position={[0, 0.1, dimensions.totalZ / 2 + offset]}>
        {/* Main dimension line */}
        <Line
          points={[
            [-dimensions.totalX / 2, 0, 0],
            [dimensions.totalX / 2, 0, 0],
          ]}
          color="#333333"
          lineWidth={1.5}
        />
        {/* End ticks */}
        <Line
          points={[
            [-dimensions.totalX / 2, 0, -tickSize / 2],
            [-dimensions.totalX / 2, 0, tickSize / 2],
          ]}
          color="#333333"
          lineWidth={1.5}
        />
        <Line
          points={[
            [dimensions.totalX / 2, 0, -tickSize / 2],
            [dimensions.totalX / 2, 0, tickSize / 2],
          ]}
          color="#333333"
          lineWidth={1.5}
        />
        {/* Label */}
        <Html position={[0, 0, 1]} center>
          <div className="bg-white/90 px-2 py-0.5 rounded text-xs font-medium text-gray-700 whitespace-nowrap shadow-sm">
            {formatDimension(dimensions.totalXInches, unitSystem)}
          </div>
        </Html>
      </group>

      {/* Z Direction (Depth) - along positive X edge */}
      <group position={[dimensions.totalX / 2 + offset, 0.1, 0]}>
        {/* Main dimension line */}
        <Line
          points={[
            [0, 0, -dimensions.totalZ / 2],
            [0, 0, dimensions.totalZ / 2],
          ]}
          color="#333333"
          lineWidth={1.5}
        />
        {/* End ticks */}
        <Line
          points={[
            [-tickSize / 2, 0, -dimensions.totalZ / 2],
            [tickSize / 2, 0, -dimensions.totalZ / 2],
          ]}
          color="#333333"
          lineWidth={1.5}
        />
        <Line
          points={[
            [-tickSize / 2, 0, dimensions.totalZ / 2],
            [tickSize / 2, 0, dimensions.totalZ / 2],
          ]}
          color="#333333"
          lineWidth={1.5}
        />
        {/* Label */}
        <Html position={[1, 0, 0]} center>
          <div className="bg-white/90 px-2 py-0.5 rounded text-xs font-medium text-gray-700 whitespace-nowrap shadow-sm">
            {formatDimension(dimensions.totalZInches, unitSystem)}
          </div>
        </Html>
      </group>

      {/* Height - vertical at corner */}
      <group position={[dimensions.totalX / 2 + offset, 0, dimensions.totalZ / 2 + offset]}>
        {/* Main dimension line */}
        <Line
          points={[
            [0, 0, 0],
            [0, dimensions.totalHeight, 0],
          ]}
          color="#333333"
          lineWidth={1.5}
        />
        {/* End ticks */}
        <Line
          points={[
            [-tickSize / 2, 0, 0],
            [tickSize / 2, 0, 0],
          ]}
          color="#333333"
          lineWidth={1.5}
        />
        <Line
          points={[
            [-tickSize / 2, dimensions.totalHeight, 0],
            [tickSize / 2, dimensions.totalHeight, 0],
          ]}
          color="#333333"
          lineWidth={1.5}
        />
        {/* Label */}
        <Html position={[1.5, dimensions.totalHeight / 2, 0]} center>
          <div className="bg-white/90 px-2 py-0.5 rounded text-xs font-medium text-gray-700 whitespace-nowrap shadow-sm">
            {formatDimension(dimensions.totalHeightInches, unitSystem)}
          </div>
        </Html>
      </group>

      {/* Bay spacing indicator - single bay on X */}
      <group position={[-dimensions.totalX / 2 + dimensions.spacingX / 2, 0.1, -dimensions.totalZ / 2 - offset]}>
        <Line
          points={[
            [-dimensions.spacingX / 2, 0, 0],
            [dimensions.spacingX / 2, 0, 0],
          ]}
          color="#666666"
          lineWidth={1}
        />
        <Line
          points={[
            [-dimensions.spacingX / 2, 0, -tickSize / 3],
            [-dimensions.spacingX / 2, 0, tickSize / 3],
          ]}
          color="#666666"
          lineWidth={1}
        />
        <Line
          points={[
            [dimensions.spacingX / 2, 0, -tickSize / 3],
            [dimensions.spacingX / 2, 0, tickSize / 3],
          ]}
          color="#666666"
          lineWidth={1}
        />
        <Html position={[0, 0, -1]} center>
          <div className="bg-gray-100/90 px-1.5 py-0.5 rounded text-[10px] text-gray-600 whitespace-nowrap">
            Bay: {formatDimension(dimensions.spacingXInches, unitSystem)}
          </div>
        </Html>
      </group>

      {/* Floor height indicator - single floor on side */}
      <group position={[-dimensions.totalX / 2 - offset, dimensions.floorHeight / 2, -dimensions.totalZ / 2 - offset]}>
        <Line
          points={[
            [0, -dimensions.floorHeight / 2, 0],
            [0, dimensions.floorHeight / 2, 0],
          ]}
          color="#666666"
          lineWidth={1}
        />
        <Line
          points={[
            [-tickSize / 3, -dimensions.floorHeight / 2, 0],
            [tickSize / 3, -dimensions.floorHeight / 2, 0],
          ]}
          color="#666666"
          lineWidth={1}
        />
        <Line
          points={[
            [-tickSize / 3, dimensions.floorHeight / 2, 0],
            [tickSize / 3, dimensions.floorHeight / 2, 0],
          ]}
          color="#666666"
          lineWidth={1}
        />
        <Html position={[-1.5, 0, 0]} center>
          <div className="bg-gray-100/90 px-1.5 py-0.5 rounded text-[10px] text-gray-600 whitespace-nowrap">
            Floor: {formatDimension(dimensions.floorHeightInches, unitSystem)}
          </div>
        </Html>
      </group>
    </group>
  );
}
