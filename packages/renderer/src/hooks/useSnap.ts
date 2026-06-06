import { useCallback } from 'react';
import { useEditorStore } from '../store/editor-store';

/**
 * Snap a value to the nearest grid point.
 */
export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

/**
 * Hook that provides snap-aware position adjustment.
 */
export function useSnap() {
  const snapEnabled = useEditorStore((s) => s.snapToGrid);
  const gridSize = useEditorStore((s) => s.gridSize);

  const snap = useCallback(
    (value: number): number => {
      if (!snapEnabled) return value;
      return snapToGrid(value, gridSize);
    },
    [snapEnabled, gridSize],
  );

  return { snap, snapEnabled, gridSize };
}
