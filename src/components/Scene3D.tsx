/**
 * Scene3D Component
 *
 * Three.js scene container with camera, lighting, and controls.
 * Uses @react-three/fiber for React integration.
 * Exposes screenshot functionality via ref.
 */

import { useMemo, forwardRef, useImperativeHandle, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import type { BuildingParameters, FacadeDirection } from '../types/building';
import { BuildingModel } from './BuildingModel';
import { inchesToWorld } from '../utils/units';

interface Scene3DProps {
  params: BuildingParameters;
  onWallClick?: (facade: FacadeDirection, bayIndex: number, floorLevel: number) => void;
}

export interface Scene3DHandle {
  takeScreenshot: () => void;
}

export const Scene3D = forwardRef<Scene3DHandle, Scene3DProps>(function Scene3D(
  { params, onWallClick },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Expose screenshot method via ref
  useImperativeHandle(ref, () => ({
    takeScreenshot: () => {
      if (canvasRef.current) {
        const dataUrl = canvasRef.current.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `mass-timber-design-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      }
    },
  }));

  // Calculate grid section size to match structural bay spacing
  const gridSectionSize = useMemo(() => {
    const spacingX = inchesToWorld(params.grid.spacingX);
    const spacingY = inchesToWorld(params.grid.spacingY);
    return Math.min(spacingX, spacingY);
  }, [params.grid.spacingX, params.grid.spacingY]);

  return (
    <Canvas
      ref={canvasRef}
      camera={{
        position: [50, 35, 50],
        fov: 50,
        near: 0.1,
        far: 1000,
      }}
      shadows
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      style={{ background: '#e8e8e8' }}
    >
      {/* Lighting setup for architectural visualization */}
      {/* Key light - main directional light */}
      <directionalLight
        position={[30, 50, 30]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={200}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />

      {/* Fill light - softer, opposite side */}
      <directionalLight
        position={[-20, 30, -20]}
        intensity={0.6}
      />

      {/* Ambient light - base illumination */}
      <ambientLight intensity={0.4} />

      {/* Ground plane grid - section size matches structural bay spacing */}
      <Grid
        position={[0, 0, 0]}
        args={[200, 200]}
        cellSize={gridSectionSize / 4}
        cellThickness={0.5}
        cellColor="#dddddd"
        sectionSize={gridSectionSize}
        sectionThickness={1.5}
        sectionColor="#aaaaaa"
        fadeDistance={150}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid={true}
      />

      {/* Building geometry */}
      <BuildingModel params={params} onWallClick={onWallClick} />

      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={10}
        maxDistance={200}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 6, 0]}
      />
    </Canvas>
  );
});
