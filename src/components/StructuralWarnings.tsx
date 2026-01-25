/**
 * StructuralWarnings Component
 *
 * Displays structural verification warnings in the control panel.
 * Color-coded by severity: info (blue), warning (yellow), error (red).
 */

import type { StructuralWarning, WarningLevel } from '../types/building';

interface StructuralWarningsProps {
  warnings: StructuralWarning[];
}

// Color schemes for different warning levels
const WARNING_STYLES: Record<WarningLevel, { bg: string; border: string; icon: string; text: string }> = {
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    icon: 'text-blue-500',
    text: 'text-blue-800',
  },
  warning: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    icon: 'text-yellow-500',
    text: 'text-yellow-800',
  },
  error: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    icon: 'text-red-500',
    text: 'text-red-800',
  },
};

// Icons for different warning levels
function WarningIcon({ level }: { level: WarningLevel }) {
  const styles = WARNING_STYLES[level];

  if (level === 'error') {
    return (
      <svg className={`w-4 h-4 ${styles.icon} flex-shrink-0 mt-0.5`} fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      </svg>
    );
  }

  if (level === 'warning') {
    return (
      <svg className={`w-4 h-4 ${styles.icon} flex-shrink-0 mt-0.5`} fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
    );
  }

  // Info icon
  return (
    <svg className={`w-4 h-4 ${styles.icon} flex-shrink-0 mt-0.5`} fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
    </svg>
  );
}

// Component label for the warning source
const COMPONENT_LABELS: Record<string, string> = {
  floor: 'Floor',
  beam: 'Beam',
  column: 'Column',
  wall: 'Wall',
};

export function StructuralWarnings({ warnings }: StructuralWarningsProps) {
  if (warnings.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-md p-2">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className="text-xs text-green-800 font-medium">Structural checks pass</span>
        </div>
      </div>
    );
  }

  // Sort warnings by severity: error first, then warning, then info
  const sortedWarnings = [...warnings].sort((a, b) => {
    const order: Record<WarningLevel, number> = { error: 0, warning: 1, info: 2 };
    return order[a.level] - order[b.level];
  });

  return (
    <div className="space-y-2">
      {sortedWarnings.map((warning) => {
        const styles = WARNING_STYLES[warning.level];

        return (
          <div
            key={warning.id}
            className={`${styles.bg} border ${styles.border} rounded-md p-2`}
          >
            <div className="flex gap-2">
              <WarningIcon level={warning.level} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1 mb-0.5">
                  <span className={`text-[10px] font-semibold uppercase ${styles.text} opacity-70`}>
                    {COMPONENT_LABELS[warning.component] || warning.component}
                  </span>
                </div>
                <p className={`text-xs ${styles.text} leading-tight`}>
                  {warning.message}
                </p>
                {warning.recommendation && (
                  <p className={`text-[10px] ${styles.text} opacity-75 mt-1 leading-tight`}>
                    {warning.recommendation}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
