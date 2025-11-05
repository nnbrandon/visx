/**
 * Utility functions for ServiceGraph component
 */

/**
 * Utility functions for ServiceGraph component
 */
import type { Edge, LayoutNode } from './types';
import { GRAPH_CONFIG, GROUP_PALETTE } from './constants';

/**
 * Builds an SVG path string from an array of points using quadratic bezier curves
 */
export function buildEdgePath(points: Array<{ x: number; y: number }>): string {
  if (!points.length) return "";
  
  const [p0, ...rest] = points;
  let d = `M ${p0.x},${p0.y}`;
  
  for (let i = 0; i < rest.length; i++) {
    const p = rest[i];
    const prev = i === 0 ? p0 : rest[i - 1];
    const mx = (prev.x + p.x) / 2;
    d += ` Q ${mx},${prev.y} ${p.x},${p.y}`;
  }
  
  return d;
}

/**
 * Calculates edge stroke width based on traffic count
 */
export function calculateEdgeWeight(count: number | undefined, maxCount: number): number {
  const normalizedCount = (count || 1) / maxCount;
  return Math.max(
    GRAPH_CONFIG.MIN_EDGE_WIDTH,
    normalizedCount * GRAPH_CONFIG.MAX_EDGE_WIDTH
  );
}

/**
 * Determines if an edge flows backwards (right to left in LR layout)
 */
export function isReverseEdge(points: Array<{ x: number; y: number }>): boolean {
  if (points.length < 2) return false;
  const start = points[0];
  const end = points[points.length - 1];
  return end.x < start.x;
}

/**
 * Checks if a node should be dimmed based on current selection
 */
export function isNodeDimmed(
  nodeId: string,
  selected: Set<string>,
  edges: Edge[]
): boolean {
  if (selected.size === 0) return false;
  if (selected.has(nodeId)) return false;
  
  // Check if node is a neighbor of any selected node
  const neighborSet = new Set<string>();
  edges.forEach(edge => {
    if (selected.has(edge.source)) neighborSet.add(edge.target);
    if (selected.has(edge.target)) neighborSet.add(edge.source);
  });
  
  return !neighborSet.has(nodeId);
}

/**
 * Checks if an edge should be dimmed based on current selection
 */
export function isEdgeDimmed(
  source: string,
  target: string,
  selected: Set<string>
): boolean {
  if (selected.size === 0) return false;
  return !selected.has(source) && !selected.has(target);
}

/**
 * Assigns colors to groups based on the order they appear in nodes
 */
export function assignGroupColors(nodes: LayoutNode[]): Map<string, string> {
  const groupColor = new Map<string, string>();
  let colorIndex = 0;
  
  for (const node of nodes) {
    const key = node.group || 'default';
    if (!groupColor.has(key)) {
      groupColor.set(key, GROUP_PALETTE[colorIndex++ % GROUP_PALETTE.length]);
    }
  }
  
  return groupColor;
}

/**
 * Calculates the maximum count value from edges
 */
export function getMaxCount(edges: Edge[]): number {
  const values = edges.map(e => e.count || 1);
  return values.length ? Math.max(...values) : 1;
}

