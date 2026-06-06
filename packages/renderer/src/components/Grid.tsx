import { Line } from 'react-konva';
import { useEditorStore } from '../store/editor-store';

interface GridProps {
  width: number;
  height: number;
}

/**
 * Renders a grid overlay on the canvas.
 * Major grid lines every 50pt, minor grid lines at gridSize intervals.
 */
export function Grid({ width, height }: GridProps) {
  const gridSize = useEditorStore((s) => s.gridSize);
  const lines = [];
  const majorInterval = 50;

  // Vertical lines
  for (let x = 0; x <= width; x += gridSize) {
    const isMajor = x % majorInterval === 0;
    lines.push(
      <Line
        key={`v-${x}`}
        points={[x, 0, x, height]}
        stroke={isMajor ? '#d0d0d0' : '#e8e8e8'}
        strokeWidth={isMajor ? 0.5 : 0.25}
        dash={isMajor ? undefined : [2, 4]}
      />,
    );
  }

  // Horizontal lines
  for (let y = 0; y <= height; y += gridSize) {
    const isMajor = y % majorInterval === 0;
    lines.push(
      <Line
        key={`h-${y}`}
        points={[0, y, width, y]}
        stroke={isMajor ? '#d0d0d0' : '#e8e8e8'}
        strokeWidth={isMajor ? 0.5 : 0.25}
        dash={isMajor ? undefined : [2, 4]}
      />,
    );
  }

  return <>{lines}</>;
}
