/**
 * GraphEdge component - renders a single edge in the service graph
 */

import type { LayoutEdge } from '../types';
import { EDGE_COLORS } from '../constants';
import { buildEdgePath } from '../utils';

interface GraphEdgeProps {
  edge: LayoutEdge;
  weight: number;
  isActive: boolean;
  isDimmed: boolean;
  isReverse: boolean;
  onMouseEnter: (event: React.MouseEvent) => void;
  onMouseLeave: () => void;
}

function getMarkerUrl(isActive: boolean, isDimmed: boolean, isReverse: boolean): string {
  if (isActive) return 'url(#arrow-active)';
  if (isDimmed) return 'url(#arrow-dimmed)';
  // Treat reverse edges as normal
  return 'url(#arrow-normal)';
}

export function GraphEdge({
  edge,
  weight,
  isActive,
  isDimmed,
  isReverse,
  onMouseEnter,
  onMouseLeave,
}: GraphEdgeProps) {
  const pathData = buildEdgePath(edge.points);
  
  // Determine stroke color based on state (treat reverse edges as normal)
  let strokeColor: string;
  if (isActive) {
    strokeColor = EDGE_COLORS.active;
  } else if (isDimmed) {
    strokeColor = EDGE_COLORS.dimmed;
  } else {
    strokeColor = EDGE_COLORS.normal;
  }
  
  const strokeOpacity = isActive ? 0.95 : isDimmed ? 0.4 : 0.85;
  const strokeDasharray = undefined; // No dashed lines
  const markerUrl = getMarkerUrl(isActive, isDimmed, isReverse);

  return (
    <g
      style={{ cursor: 'pointer' }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <path
        d={pathData}
        fill="none"
        stroke={strokeColor}
        strokeOpacity={strokeOpacity}
        strokeWidth={weight}
        strokeDasharray={strokeDasharray}
        markerEnd={markerUrl}
      />
    </g>
  );
}

