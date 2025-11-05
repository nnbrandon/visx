/**
 * Type definitions for ServiceGraph component
 */

export type NodeStatus = 'healthy' | 'degraded' | 'down';

export interface Node {
  id: string;
  label?: string;
  group?: string;
  status?: NodeStatus;
}

export interface Edge {
  source: string;
  target: string;
  count?: number;
  latencyMsP50?: number;
}

export interface GraphData {
  nodes: Node[];
  edges: Edge[];
}

export interface ServiceGraphProps {
  data: GraphData;
  width?: number | string;
  height?: number | string;
  rankdir?: 'LR' | 'RL' | 'TB' | 'BT';
  onNodeClick?: (nodeId: string) => void;
}

export interface LayoutNode extends Node {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutEdge {
  v: string;
  w: string;
  points: Array<{ x: number; y: number }>;
  data: Edge;
}

export interface GraphLayout {
  nodes: LayoutNode[];
  edges: LayoutEdge[];
  bbox: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
  };
}

export interface TooltipData {
  type: 'node' | 'edge';
  // Node tooltip data
  id?: string;
  label?: string;
  status?: NodeStatus;
  group?: string;
  // Edge tooltip data
  source?: string;
  target?: string;
  count?: number;
  latency?: number;
  reverse?: boolean;
}

export interface HoverEdge {
  source: string;
  target: string;
}

