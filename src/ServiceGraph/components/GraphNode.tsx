/**
 * GraphNode component - renders a single node in the service graph
 */

import React from 'react';
import type { LayoutNode } from '../types';
import { STATUS_COLORS } from '../constants';

interface GraphNodeProps {
  node: LayoutNode;
  isDimmed: boolean;
  strokeColor: string;
  onClick: (event: React.MouseEvent) => void;
  onMouseEnter: (event: React.MouseEvent) => void;
  onMouseLeave: () => void;
}

export function GraphNode({
  node,
  isDimmed,
  strokeColor,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: GraphNodeProps) {
  const statusColor = STATUS_COLORS[node.status || 'healthy'];
  const fillColor = isDimmed ? '#F9FAFB' : '#FFFFFF';
  const textColor = isDimmed ? '#9CA3AF' : '#111827';
  const groupColor = isDimmed ? '#9CA3AF' : '#6B7280';

  return (
    <g
      transform={`translate(${node.x - node.width / 2}, ${node.y - node.height / 2})`}
      style={{ cursor: 'pointer', filter: 'url(#shadow)' }}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Node rectangle */}
      <rect
        rx={12}
        ry={12}
        width={node.width}
        height={node.height}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={2}
      />
      
      {/* Status indicator bar */}
      <rect
        x={-2}
        y={node.height / 2 - 8}
        width={6}
        height={16}
        fill={statusColor}
      />
      
      {/* Node label */}
      <text
        x={node.width / 2}
        y={node.height / 2}
        dominantBaseline="middle"
        textAnchor="middle"
        style={{ fontSize: 13, fontWeight: 600, fill: textColor }}
      >
        {node.label || node.id}
      </text>
      
      {/* Group label (bottom-right) */}
      {node.group && (
        <text
          x={node.width - 6}
          y={node.height - 6}
          textAnchor="end"
          style={{ fontSize: 11, fill: groupColor }}
        >
          {node.group}
        </text>
      )}
    </g>
  );
}

