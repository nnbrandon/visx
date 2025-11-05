/**
 * Configuration constants for ServiceGraph component
 */

export const GRAPH_CONFIG = {
  NODE_WIDTH: 160,
  NODE_HEIGHT: 48,
  NODES_SEP: 48,
  RANK_SEP: 96,
  MARGIN: 40,
  PADDING: 40,
  MIN_SCALE: 0.2,
  MAX_SCALE: 3,
  MIN_EDGE_WIDTH: 1.5,
  MAX_EDGE_WIDTH: 6,
  DEFAULT_WIDTH: 900,
  DEFAULT_HEIGHT: 600,
} as const;

export const GROUP_PALETTE = [
  "#2563eb",
  "#0891b2",
  "#059669",
  "#ca8a04",
  "#7c3aed",
  "#dc2626",
  "#0ea5e9",
  "#16a34a",
  "#ea580c",
  "#9333ea",
] as const;

export const STATUS_COLORS = {
  healthy: "#10b981",
  degraded: "#f59e0b",
  down: "#ef4444",
} as const;

export const EDGE_COLORS = {
  active: '#111827',
  dimmed: '#D1D5DB',
  reverse: '#ef4444',
  normal: '#6B7280',
} as const;

export const ZOOM_CONFIG = {
  SCALE_INCREMENT: 1.2,
  SCALE_DECREMENT: 0.8,
} as const;

