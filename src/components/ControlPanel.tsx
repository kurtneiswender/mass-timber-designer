/**
 * ControlPanel Component
 *
 * UI controls for building parameters.
 * Displays sliders, inputs, and presets for grid and column configuration.
 */

import type {
  BuildingParameters,
  UnitSystem,
  ColumnPresetKey,
  BeamPresetKey,
  FloorPlyCount,
  WallPlyCount,
} from '../types/building';
import {
  GRID_CONSTRAINTS,
  COLUMN_PRESETS,
  FLOOR_CONSTRAINTS,
  BEAM_PRESETS,
  FLOOR_PLY_THICKNESS,
  WALL_PLY_THICKNESS,
} from '../types/building';
import {
  formatDimension,
  getSpacingDisplayValue,
  displayValueToInches,
  getUnitLabel,
  getSpacingRange,
} from '../utils/units';
import { getTotalColumnCount, getBuildingFootprint } from '../utils/geometry';
import { generateStructuralWarnings } from '../utils/structural';
import { StructuralWarnings } from './StructuralWarnings';

interface ControlPanelProps {
  params: BuildingParameters;
  onChange: (params: BuildingParameters) => void;
  onScreenshot?: () => void;
}

export function ControlPanel({ params, onChange, onScreenshot }: ControlPanelProps) {
  const { grid, column, beam, floor, wall, windows, display, unitSystem } = params;

  // Derived values for display
  const totalColumns = getTotalColumnCount(grid);
  const footprint = getBuildingFootprint(grid);
  const spacingRange = getSpacingRange(unitSystem);
  const unitLabel = getUnitLabel(unitSystem);
  const buildingHeight = floor.count * floor.height; // in inches
  const windowCount = windows.windows.length;

  // Generate structural warnings
  const structuralWarnings = generateStructuralWarnings(params);

  // Handler for unit system toggle
  const handleUnitToggle = () => {
    const newSystem: UnitSystem = unitSystem === 'imperial' ? 'metric' : 'imperial';
    onChange({ ...params, unitSystem: newSystem });
  };

  // Handler for grid spacing changes
  const handleSpacingChange = (axis: 'X' | 'Y', displayValue: number) => {
    const inches = displayValueToInches(displayValue, unitSystem);
    const clampedInches = Math.max(
      GRID_CONSTRAINTS.MIN_SPACING_INCHES,
      Math.min(GRID_CONSTRAINTS.MAX_SPACING_INCHES, inches)
    );

    onChange({
      ...params,
      grid: {
        ...grid,
        [`spacing${axis}`]: clampedInches,
      },
    });
  };

  // Handler for bay count changes
  const handleBayCountChange = (axis: 'X' | 'Y', value: number) => {
    const clampedValue = Math.max(
      GRID_CONSTRAINTS.MIN_BAY_COUNT,
      Math.min(GRID_CONSTRAINTS.MAX_BAY_COUNT, value)
    );

    onChange({
      ...params,
      grid: {
        ...grid,
        [`count${axis}`]: clampedValue,
      },
    });
  };

  // Handler for column preset selection
  const handleColumnPreset = (presetKey: ColumnPresetKey) => {
    const preset = COLUMN_PRESETS[presetKey];
    onChange({
      ...params,
      column: {
        width: preset.width,
        depth: preset.depth,
      },
    });
  };

  // Handler for floor count changes
  const handleFloorCountChange = (value: number) => {
    const clampedValue = Math.max(
      FLOOR_CONSTRAINTS.MIN_FLOORS,
      Math.min(FLOOR_CONSTRAINTS.MAX_FLOORS, value)
    );
    onChange({
      ...params,
      floor: { ...floor, count: clampedValue },
    });
  };

  // Handler for floor height changes
  const handleFloorHeightChange = (displayValue: number) => {
    const inches = displayValueToInches(displayValue, unitSystem);
    const clampedInches = Math.max(
      FLOOR_CONSTRAINTS.MIN_HEIGHT_INCHES,
      Math.min(FLOOR_CONSTRAINTS.MAX_HEIGHT_INCHES, inches)
    );
    onChange({
      ...params,
      floor: { ...floor, height: clampedInches },
    });
  };

  // Handler for wall toggle
  const handleWallToggle = () => {
    onChange({
      ...params,
      wall: { ...wall, enabled: !wall.enabled },
    });
  };

  // Handler for beam preset selection
  const handleBeamPreset = (presetKey: BeamPresetKey) => {
    const preset = BEAM_PRESETS[presetKey];
    onChange({
      ...params,
      beam: {
        ...beam,
        width: preset.width,
        depth: preset.depth,
      },
    });
  };

  // Handler for beam toggle
  const handleBeamToggle = () => {
    onChange({
      ...params,
      beam: { ...beam, enabled: !beam.enabled },
    });
  };

  // Handler for floor ply count
  const handleFloorPlyChange = (plyCount: FloorPlyCount) => {
    onChange({
      ...params,
      floor: { ...floor, plyCount },
    });
  };

  // Handler for wall ply count
  const handleWallPlyChange = (plyCount: WallPlyCount) => {
    onChange({
      ...params,
      wall: { ...wall, plyCount },
    });
  };

  // Handler to clear all windows
  const handleClearWindows = () => {
    onChange({
      ...params,
      windows: { ...windows, windows: [] },
    });
  };

  // Handler for display toggles
  const handleToggleDimensions = () => {
    onChange({
      ...params,
      display: { ...display, showDimensions: !display.showDimensions },
    });
  };

  const handleToggleGridLines = () => {
    onChange({
      ...params,
      display: { ...display, showGridLines: !display.showGridLines },
    });
  };

  // Check which preset is currently active
  const getActivePreset = (): ColumnPresetKey | null => {
    for (const [key, preset] of Object.entries(COLUMN_PRESETS)) {
      if (preset.width === column.width && preset.depth === column.depth) {
        return key as ColumnPresetKey;
      }
    }
    return null;
  };

  const activePreset = getActivePreset();

  // Check which beam preset is currently active
  const getActiveBeamPreset = (): BeamPresetKey | null => {
    for (const [key, preset] of Object.entries(BEAM_PRESETS)) {
      if (preset.width === beam.width && preset.depth === beam.depth) {
        return key as BeamPresetKey;
      }
    }
    return null;
  };

  const activeBeamPreset = getActiveBeamPreset();

  return (
    <div className="control-panel absolute top-4 left-4 w-72 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-4 max-h-[calc(100vh-32px)] overflow-y-auto">
      {/* Header */}
      <div className="mb-4 pb-3 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Building Parameters</h2>
        <p className="text-xs text-gray-500 mt-1">Adjust grid and column settings</p>
      </div>

      {/* Unit System Toggle */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-gray-600 mb-2">Unit System</label>
        <div className="flex rounded-md overflow-hidden border border-gray-300">
          <button
            className={`flex-1 py-1.5 text-sm font-medium transition-colors ${
              unitSystem === 'imperial'
                ? 'bg-amber-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => unitSystem !== 'imperial' && handleUnitToggle()}
          >
            Imperial (ft)
          </button>
          <button
            className={`flex-1 py-1.5 text-sm font-medium transition-colors ${
              unitSystem === 'metric'
                ? 'bg-amber-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
            onClick={() => unitSystem !== 'metric' && handleUnitToggle()}
          >
            Metric (m)
          </button>
        </div>
      </div>

      {/* Structural Warnings Section */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Structural Check</h3>
        <StructuralWarnings warnings={structuralWarnings} />
      </div>

      {/* Grid Spacing Section */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Bay Spacing</h3>

        {/* X Spacing */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>X Direction</span>
            <span className="font-medium">{formatDimension(grid.spacingX, unitSystem)}</span>
          </div>
          <input
            type="range"
            min={spacingRange.min}
            max={spacingRange.max}
            step={spacingRange.step}
            value={getSpacingDisplayValue(grid.spacingX, unitSystem)}
            onChange={(e) => handleSpacingChange('X', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-0.5">
            <span>{spacingRange.min} {unitLabel}</span>
            <span>{spacingRange.max} {unitLabel}</span>
          </div>
        </div>

        {/* Y Spacing */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Y Direction</span>
            <span className="font-medium">{formatDimension(grid.spacingY, unitSystem)}</span>
          </div>
          <input
            type="range"
            min={spacingRange.min}
            max={spacingRange.max}
            step={spacingRange.step}
            value={getSpacingDisplayValue(grid.spacingY, unitSystem)}
            onChange={(e) => handleSpacingChange('Y', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-0.5">
            <span>{spacingRange.min} {unitLabel}</span>
            <span>{spacingRange.max} {unitLabel}</span>
          </div>
        </div>
      </div>

      {/* Bay Count Section */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Number of Bays</h3>

        <div className="grid grid-cols-2 gap-3">
          {/* X Count */}
          <div>
            <label className="block text-xs text-gray-600 mb-1">X Direction</label>
            <input
              type="number"
              min={GRID_CONSTRAINTS.MIN_BAY_COUNT}
              max={GRID_CONSTRAINTS.MAX_BAY_COUNT}
              value={grid.countX}
              onChange={(e) => handleBayCountChange('X', parseInt(e.target.value, 10) || 2)}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          {/* Y Count */}
          <div>
            <label className="block text-xs text-gray-600 mb-1">Y Direction</label>
            <input
              type="number"
              min={GRID_CONSTRAINTS.MIN_BAY_COUNT}
              max={GRID_CONSTRAINTS.MAX_BAY_COUNT}
              value={grid.countY}
              onChange={(e) => handleBayCountChange('Y', parseInt(e.target.value, 10) || 2)}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Column Size Presets */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Column Size</h3>
        <div className="flex flex-col gap-1.5">
          {(Object.keys(COLUMN_PRESETS) as ColumnPresetKey[]).map((key) => {
            const preset = COLUMN_PRESETS[key];
            const isActive = activePreset === key;

            return (
              <button
                key={key}
                onClick={() => handleColumnPreset(key)}
                className={`w-full py-1.5 px-3 text-sm text-left rounded transition-colors ${
                  isActive
                    ? 'bg-amber-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Beam Size Presets */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700">Beam Size</h3>
          <button
            onClick={handleBeamToggle}
            className={`relative w-10 h-5 rounded-full transition-colors ${
              beam.enabled ? 'bg-amber-600' : 'bg-gray-300'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                beam.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
        <div className="flex flex-col gap-1.5">
          {(Object.keys(BEAM_PRESETS) as BeamPresetKey[]).map((key) => {
            const preset = BEAM_PRESETS[key];
            const isActive = activeBeamPreset === key;

            return (
              <button
                key={key}
                onClick={() => handleBeamPreset(key)}
                disabled={!beam.enabled}
                className={`w-full py-1.5 px-3 text-sm text-left rounded transition-colors ${
                  !beam.enabled
                    ? 'bg-gray-50 text-gray-400 cursor-not-allowed'
                    : isActive
                    ? 'bg-amber-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Floor Configuration */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Floors</h3>

        {/* Number of Floors */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Number of Floors</span>
            <span className="font-medium">{floor.count}</span>
          </div>
          <input
            type="range"
            min={FLOOR_CONSTRAINTS.MIN_FLOORS}
            max={FLOOR_CONSTRAINTS.MAX_FLOORS}
            step={1}
            value={floor.count}
            onChange={(e) => handleFloorCountChange(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-0.5">
            <span>{FLOOR_CONSTRAINTS.MIN_FLOORS}</span>
            <span>{FLOOR_CONSTRAINTS.MAX_FLOORS}</span>
          </div>
        </div>

        {/* Floor-to-Floor Height */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Floor-to-Floor Height</span>
            <span className="font-medium">{formatDimension(floor.height, unitSystem)}</span>
          </div>
          <input
            type="range"
            min={unitSystem === 'imperial' ? 10 : 3.0}
            max={unitSystem === 'imperial' ? 14 : 4.3}
            step={unitSystem === 'imperial' ? 0.5 : 0.1}
            value={getSpacingDisplayValue(floor.height, unitSystem)}
            onChange={(e) => handleFloorHeightChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-0.5">
            <span>{unitSystem === 'imperial' ? '10' : '3.0'} {unitLabel}</span>
            <span>{unitSystem === 'imperial' ? '14' : '4.3'} {unitLabel}</span>
          </div>
        </div>

        {/* Floor CLT Ply Count */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Floor CLT Panel</span>
            <span className="font-medium">{floor.plyCount}-ply ({FLOOR_PLY_THICKNESS[floor.plyCount].toFixed(1)}")</span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {([3, 5, 7, 9] as FloorPlyCount[]).map((ply) => (
              <button
                key={ply}
                onClick={() => handleFloorPlyChange(ply)}
                className={`py-1 text-xs rounded transition-colors ${
                  floor.plyCount === ply
                    ? 'bg-amber-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {ply}-ply
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Facade / Enclosure */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Enclosure</h3>

        {/* Wall Toggle */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-600">Show Walls</span>
          <button
            onClick={handleWallToggle}
            className={`relative w-10 h-5 rounded-full transition-colors ${
              wall.enabled ? 'bg-amber-600' : 'bg-gray-300'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                wall.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Wall CLT Ply Count */}
        {wall.enabled && (
          <div className="mb-3">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>Wall CLT Panel</span>
              <span className="font-medium">{wall.plyCount}-ply ({WALL_PLY_THICKNESS[wall.plyCount].toFixed(1)}")</span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {([3, 5, 7] as WallPlyCount[]).map((ply) => (
                <button
                  key={ply}
                  onClick={() => handleWallPlyChange(ply)}
                  className={`py-1 text-xs rounded transition-colors ${
                    wall.plyCount === ply
                      ? 'bg-amber-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {ply}-ply
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Window Count */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-600">Windows</span>
          <span className="text-xs font-medium text-gray-800">{windowCount}</span>
        </div>

        {/* Clear Windows Button */}
        {windowCount > 0 && (
          <button
            onClick={handleClearWindows}
            className="w-full py-1.5 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
          >
            Clear All Windows
          </button>
        )}
      </div>

      {/* Display Settings */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Display</h3>

        {/* Dimensions Toggle */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-600">Show Dimensions</span>
          <button
            onClick={handleToggleDimensions}
            className={`relative w-10 h-5 rounded-full transition-colors ${
              display.showDimensions ? 'bg-amber-600' : 'bg-gray-300'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                display.showDimensions ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Grid Lines Toggle */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-600">Show Grid Lines</span>
          <button
            onClick={handleToggleGridLines}
            className={`relative w-10 h-5 rounded-full transition-colors ${
              display.showGridLines ? 'bg-amber-600' : 'bg-gray-300'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                display.showGridLines ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Screenshot Button */}
        {onScreenshot && (
          <button
            onClick={onScreenshot}
            className="w-full py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Export Screenshot
          </button>
        )}
      </div>

      {/* Info Display */}
      <div className="pt-3 border-t border-gray-200">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Building Info</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-gray-50 rounded p-2">
            <span className="text-gray-500 block">Total Columns</span>
            <span className="font-semibold text-gray-800">{totalColumns}</span>
          </div>
          <div className="bg-gray-50 rounded p-2">
            <span className="text-gray-500 block">Stories</span>
            <span className="font-semibold text-gray-800">{floor.count}</span>
          </div>
          <div className="bg-gray-50 rounded p-2">
            <span className="text-gray-500 block">Footprint</span>
            <span className="font-semibold text-gray-800">
              {formatDimension(footprint.lengthX, unitSystem)} × {formatDimension(footprint.lengthY, unitSystem)}
            </span>
          </div>
          <div className="bg-gray-50 rounded p-2">
            <span className="text-gray-500 block">Height</span>
            <span className="font-semibold text-gray-800">
              {formatDimension(buildingHeight, unitSystem)}
            </span>
          </div>
        </div>
      </div>

      {/* Help hint */}
      <div className="mt-4 pt-3 border-t border-gray-200">
        <p className="text-xs text-gray-400">
          Left-click + drag to rotate. Scroll to zoom. Right-click + drag to pan.
        </p>
      </div>
    </div>
  );
}
