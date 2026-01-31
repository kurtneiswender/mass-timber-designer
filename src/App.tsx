/**
 * Mass Timber Parametric Building Designer
 *
 * Main application component that coordinates state between
 * the 3D viewport and control panel.
 */

import { useState, useCallback, useRef } from 'react';
import type { BuildingParameters, FacadeDirection, WindowInstance } from './types/building';
import { DEFAULT_BUILDING_PARAMETERS } from './types/building';
import { Scene3D, Scene3DHandle } from './components/Scene3D';
import { ControlPanel } from './components/ControlPanel';
import { Analytics } from '@vercel/analytics/react';

function App() {
  const [params, setParams] = useState<BuildingParameters>(DEFAULT_BUILDING_PARAMETERS);
  const sceneRef = useRef<Scene3DHandle>(null);

  // Handle wall click to toggle windows
  const handleWallClick = useCallback(
    (facade: FacadeDirection, bayIndex: number, floorLevel: number) => {
      setParams((prev) => {
        const existingWindowIndex = prev.windows.windows.findIndex(
          (w) => w.facade === facade && w.bayIndex === bayIndex && w.floorLevel === floorLevel
        );

        if (existingWindowIndex >= 0) {
          // Remove existing window
          const newWindows = [...prev.windows.windows];
          newWindows.splice(existingWindowIndex, 1);
          return {
            ...prev,
            windows: { ...prev.windows, windows: newWindows },
          };
        } else {
          // Add new window with default dimensions
          const newWindow: WindowInstance = {
            id: `${facade}-${bayIndex}-${floorLevel}-${Date.now()}`,
            facade,
            bayIndex,
            floorLevel,
            width: prev.windows.defaultWidth,
            height: prev.windows.defaultHeight,
            offsetX: 0,
            offsetY: prev.windows.defaultSillHeight,
          };
          return {
            ...prev,
            windows: {
              ...prev.windows,
              windows: [...prev.windows.windows, newWindow],
            },
          };
        }
      });
    },
    []
  );

  // Handle screenshot export
  const handleScreenshot = useCallback(() => {
    sceneRef.current?.takeScreenshot();
  }, []);

  return (
    <div className="relative w-full h-full">
      {/* Full-screen 3D viewport */}
      <Scene3D ref={sceneRef} params={params} onWallClick={handleWallClick} />

      {/* Overlaid control panel */}
      <ControlPanel params={params} onChange={setParams} onScreenshot={handleScreenshot} />

      {/* Application title */}
      <div className="absolute top-4 right-4 text-right">
        <h1 className="text-lg font-semibold text-gray-700 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded shadow-sm">
          Mass Timber Designer
        </h1>
        <p className="text-xs text-gray-500 mt-1 bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded">
          Phase 4: Polish
        </p>
      </div>

      {/* Interaction hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
        <p className="text-xs text-gray-600 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded shadow-sm">
          Click on wall panels to add/remove windows
        </p>
      </div>

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}

export default App;
