/**
 * ServiceGraph - A left-to-right service dependency graph using visx + dagre layout
 *
 * Features:
 * - Interactive zoom and pan
 * - Node selection and highlighting
 * - Edge hover tooltips with metrics
 * - Automatic layout using dagre
 * - Status indicators for service health
 */

import { useRef, useMemo, useState, useEffect } from 'react';
import { Zoom } from '@visx/zoom';
import { localPoint } from '@visx/event';
import { useTooltip } from '@visx/tooltip';
import styled from 'styled-components';

// Types and constants
import type { ServiceGraphProps, TooltipData } from './types';
import { GRAPH_CONFIG, ZOOM_CONFIG } from './constants';

// Hooks
import {
  useGraphLayout,
  useGraphInteractions,
  useGraphFit,
} from './hooks';

// Components
import {
  GraphNode,
  GraphEdge,
  GraphControls,
  GraphLegend,
  GraphTooltip,
} from './components';

// Utilities
import {
  calculateEdgeWeight,
  isReverseEdge,
  isNodeDimmed,
  isEdgeDimmed,
  assignGroupColors,
  getMaxCount,
} from './utils';

// Styled components for demo wrapper
const Container = styled.div`
  width: 100%;
  height: 700px;
  padding: 1rem;
  background: #fafafa;
`;

const Title = styled.h1`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #111827;
`;

const Description = styled.p`
  color: #4b5563;
  margin-bottom: 0.5rem;
`;

const GraphWrapper = styled.div`
  position: relative;
  height: 620px;
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  background: white;
  border: 1px solid #e5e7eb;
  overflow: hidden;
`;

// Example data for demo - Data Processing Pipeline
// const EXAMPLE_DATA = {
//   nodes: [
//     { id: "cdn", label: "CDN", status: "healthy" as const, group: "edge" },
//     { id: "load-balancer", label: "Load Balancer", status: "healthy" as const, group: "edge" },
//     { id: "web-app", label: "Web App", status: "healthy" as const, group: "frontend" },
//     { id: "mobile-api", label: "Mobile API", status: "healthy" as const, group: "frontend" },
//     { id: "graphql", label: "GraphQL Gateway", status: "degraded" as const, group: "api" },
//     { id: "rest-api", label: "REST API", status: "healthy" as const, group: "api" },
//     { id: "orders", label: "Orders Service", status: "healthy" as const, group: "business" },
//     { id: "catalog", label: "Catalog Service", status: "healthy" as const, group: "business" },
//     { id: "recommendations", label: "ML Recommendations", status: "down" as const, group: "ml" },
//     { id: "analytics", label: "Analytics", status: "healthy" as const, group: "ml" },
//     { id: "queue", label: "Message Queue", status: "healthy" as const, group: "infra" },
//     { id: "cache", label: "Redis Cache", status: "healthy" as const, group: "infra" },
//     { id: "postgres", label: "PostgreSQL", status: "healthy" as const, group: "storage" },
//     { id: "s3", label: "Object Storage", status: "healthy" as const, group: "storage" },
//     { id: "logs", label: "Log Aggregator", status: "healthy" as const, group: "observability" },
//   ],
//   edges: [
//     { source: "cdn", target: "load-balancer", count: 5000, latencyMsP50: 5 },
//     { source: "load-balancer", target: "web-app", count: 3200, latencyMsP50: 8 },
//     { source: "load-balancer", target: "mobile-api", count: 1800, latencyMsP50: 7 },
//     { source: "web-app", target: "graphql", count: 3000, latencyMsP50: 15 },
//     { source: "mobile-api", target: "rest-api", count: 1700, latencyMsP50: 12 },
//     { source: "graphql", target: "orders", count: 1500, latencyMsP50: 25 },
//     { source: "graphql", target: "catalog", count: 2800, latencyMsP50: 18 },
//     { source: "rest-api", target: "orders", count: 900, latencyMsP50: 20 },
//     { source: "rest-api", target: "catalog", count: 1200, latencyMsP50: 16 },
//     { source: "orders", target: "postgres", count: 2000, latencyMsP50: 10 },
//     { source: "orders", target: "queue", count: 500, latencyMsP50: 5 },
//     { source: "catalog", target: "cache", count: 3500, latencyMsP50: 2 },
//     { source: "catalog", target: "postgres", count: 800, latencyMsP50: 12 },
//     { source: "catalog", target: "s3", count: 400, latencyMsP50: 45 },
//     { source: "cache", target: "postgres", count: 600, latencyMsP50: 8 },
//     { source: "queue", target: "analytics", count: 450, latencyMsP50: 3 },
//     { source: "analytics", target: "postgres", count: 400, latencyMsP50: 15 },
//     { source: "catalog", target: "recommendations", count: 200, latencyMsP50: 120 },
//     { source: "recommendations", target: "cache", count: 180, latencyMsP50: 4 },
//     { source: "orders", target: "logs", count: 100, latencyMsP50: 2 },
//     { source: "catalog", target: "logs", count: 150, latencyMsP50: 2 },
//   ],
// };

const EXAMPLE_DATA = {
    nodes: [
      {
        id: "edge-gateway",
        label: "Edge Gateway",
        status: "healthy",
        group: "ingress",
      },
      { id: "auth", label: "Auth", status: "healthy", group: "core" },
      { id: "users", label: "Users", status: "healthy", group: "core" },
      { id: "payments", label: "Payments", status: "degraded", group: "core" },
      { id: "inventory", label: "Inventory", status: "healthy", group: "core" },
      { id: "search", label: "Search", status: "healthy", group: "feature" },
      {
        id: "notifications",
        label: "Notifications",
        status: "healthy",
        group: "feature",
      },
      { id: "email", label: "Email", status: "healthy", group: "infra" },
      { id: "sms", label: "SMS", status: "healthy", group: "infra" },
      { id: "db", label: "Primary DB", status: "healthy", group: "storage" },
    ],
    edges: [
      { source: "edge-gateway", target: "auth", count: 2000, latencyMsP50: 12 },
      { source: "edge-gateway", target: "search", count: 950, latencyMsP50: 40 },
      { source: "edge-gateway", target: "users", count: 1200, latencyMsP50: 18 },
      { source: "users", target: "db", count: 1200, latencyMsP50: 8 },
      { source: "payments", target: "db", count: 800, latencyMsP50: 14 },
      { source: "auth", target: "db", count: 2000, latencyMsP50: 6 },
      { source: "search", target: "inventory", count: 900, latencyMsP50: 22 },
      { source: "inventory", target: "db", count: 900, latencyMsP50: 10 },
      { source: "users", target: "notifications", count: 300, latencyMsP50: 25 },
      { source: "notifications", target: "email", count: 180, latencyMsP50: 30 },
      { source: "notifications", target: "sms", count: 120, latencyMsP50: 28 },
      { source: "notifications", target: "users", count: 50, latencyMsP50: 35 },
      { source: "sms", target: "edge-gateway" },
    ],
  };

/**
 * Demo wrapper component
 */
export default function ServiceGraphDemo() {
  return (
    <Container>
      <Title>Service Graph</Title>
      <Description>
        Left→Right view of which services talk to each other. Zoom, pan, and hover for details.
      </Description>
      <GraphWrapper>
        <ServiceGraph data={EXAMPLE_DATA} />
      </GraphWrapper>
    </Container>
  );
}

/**
 * Main ServiceGraph component
 */
export function ServiceGraph({
  data,
  width = '100%',
  height = '100%',
  rankdir = 'LR',
  onNodeClick,
}: ServiceGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<{ reset: () => void } | null>(null);
  const hasInitializedRef = useRef(false);
  
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: GRAPH_CONFIG.DEFAULT_WIDTH,
    height: GRAPH_CONFIG.DEFAULT_HEIGHT,
  });
  
  // Measure PARENT element dimensions (not self - avoids feedback loop)
  useEffect(() => {
    const container = containerRef.current;
    if (!container?.parentElement) return;

    const parent = container.parentElement;

    const updateDimensions = () => {
      const rect = parent.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setDimensions({
          width: rect.width,
          height: rect.height,
        });
      }
    };

    // Initial measurement
    updateDimensions();

    // Use ResizeObserver on PARENT only
    const resizeObserver = new ResizeObserver(updateDimensions);
    resizeObserver.observe(parent);

    return () => resizeObserver.disconnect();
  }, []);
  
  // Reset zoom after first dimension measurement
  useEffect(() => {
    if (!hasInitializedRef.current && zoomRef.current && 
        (dimensions.width !== GRAPH_CONFIG.DEFAULT_WIDTH || 
         dimensions.height !== GRAPH_CONFIG.DEFAULT_HEIGHT)) {
      hasInitializedRef.current = true;
      // Small delay to ensure layout is complete
      setTimeout(() => {
        zoomRef.current?.reset();
      }, 50);
    }
  }, [dimensions]);
  
  // Custom hooks for state management
  const layout = useGraphLayout(data, rankdir);
  const { state: interactionState, handlers: interactionHandlers } = useGraphInteractions();
  
  // Tooltip state
  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = 
    useTooltip<TooltipData>();

  // Use measured dimensions for viewport
  const viewportWidth = dimensions.width;
  const viewportHeight = dimensions.height;
  
  // Container dimensions (can be % or px)
  const containerWidth = width;
  const containerHeight = height;
  
  // Calculate fit transformation
  const fitTransform = useGraphFit(layout, viewportWidth, viewportHeight);
  
  // Calculate maximum edge count for weight normalization
  const maxCount = useMemo(() => getMaxCount(data.edges), [data.edges]);
  
  // Assign colors to groups
  const groupColors = useMemo(() => assignGroupColors(layout.nodes), [layout.nodes]);

  return (
    <div
      ref={containerRef}
      style={{ 
        width: containerWidth, 
        height: containerHeight, 
        position: 'relative', 
        overflow: 'hidden',
      }}
    >
      <Zoom
        width={viewportWidth}
        height={viewportHeight}
        scaleXMin={GRAPH_CONFIG.MIN_SCALE}
        scaleXMax={GRAPH_CONFIG.MAX_SCALE}
        scaleYMin={GRAPH_CONFIG.MIN_SCALE}
        scaleYMax={GRAPH_CONFIG.MAX_SCALE}
        initialTransformMatrix={{
          translateX: fitTransform.translate.x,
          translateY: fitTransform.translate.y,
          scaleX: fitTransform.scale,
          scaleY: fitTransform.scale,
          skewX: 0,
          skewY: 0,
        }}
      >
        {(zoom) => {
          // Store zoom instance in ref
          zoomRef.current = zoom;
          
          return (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <svg width={viewportWidth} height={viewportHeight}>
              {/* SVG Definitions */}
              <defs>
                {/* 
                  SVG Markers: Reusable graphics attached to paths
                  - Markers are like "stamps" that decorate the start/end of lines
                  - We define 4 arrow markers with different colors for different edge states
                  - They auto-rotate to match the direction of the line they're on
                */}
                
                {/* Arrow for normal edges (gray) */}
                <marker
                  id="arrow-normal"           // Unique ID to reference this marker
                  markerWidth="12"            // Width of the marker viewport
                  markerHeight="12"           // Height of the marker viewport
                  refX="10"                   // X position where the line attaches to the marker
                  refY="6"                    // Y position where the line attaches to the marker (center)
                  orient="auto"               // Auto-rotate marker to match line direction
                  markerUnits="userSpaceOnUse" // Use same coordinate system as the path
                >
                  {/* Triangle path: (0,0) → (12,6) → (0,12) → close */}
                  <path d="M 0 0 L 12 6 L 0 12 z" fill="#6B7280" />
                </marker>
                
                {/* Arrow for active/hovered edges (dark) */}
                <marker
                  id="arrow-active"
                  markerWidth="12"
                  markerHeight="12"
                  refX="10"
                  refY="6"
                  orient="auto"
                  markerUnits="userSpaceOnUse"
                >
                  <path d="M 0 0 L 12 6 L 0 12 z" fill="#111827" />
                </marker>
                
                {/* Arrow for dimmed edges when other nodes are selected (light gray) */}
                <marker
                  id="arrow-dimmed"
                  markerWidth="12"
                  markerHeight="12"
                  refX="10"
                  refY="6"
                  orient="auto"
                  markerUnits="userSpaceOnUse"
                >
                  <path d="M 0 0 L 12 6 L 0 12 z" fill="#D1D5DB" />
                </marker>
                
                {/* Arrow for reverse/backward edges (red) */}
                <marker
                  id="arrow-reverse"
                  markerWidth="12"
                  markerHeight="12"
                  refX="10"
                  refY="6"
                  orient="auto"
                  markerUnits="userSpaceOnUse"
                >
                  <path d="M 0 0 L 12 6 L 0 12 z" fill="#111827" />
                </marker>
                
                {/* Drop shadow filter for nodes */}
                <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.15" />
                </filter>
              </defs>

              {/* Panning surface */}
              <rect
                width={viewportWidth}
                height={viewportHeight}
                fill="#ffffff"
                onMouseDown={zoom.dragStart}
                onMouseUp={zoom.dragEnd}
                onMouseMove={zoom.dragMove}
                onDoubleClick={(event) => {
                  const point = localPoint(event) || {
                    x: viewportWidth / 2,
                    y: viewportHeight / 2,
                  };
                  zoom.scale({ scaleX: 1.2, scaleY: 1.2, point });
                }}
              />

              {/* Graph content */}
              <g transform={zoom.toString()}>
                {/* Render edges */}
                {layout.edges.map((edge, idx) => {
                  const weight = calculateEdgeWeight(edge.data.count, maxCount);
                  const isReverse = isReverseEdge(edge.points);
                  const isActive = 
                    interactionState.hoverEdge?.source === edge.v &&
                    interactionState.hoverEdge?.target === edge.w;
                  const isDimmed = isEdgeDimmed(
                    edge.v,
                    edge.w,
                    interactionState.selected
                  );

                  return (
                    <GraphEdge
                      key={`${edge.v}->${edge.w}-${idx}`}
                      edge={edge}
                      weight={weight}
                      isActive={isActive}
                      isDimmed={isDimmed}
                      isReverse={isReverse}
                      onMouseEnter={(evt) => {
                        interactionHandlers.setHoverEdge({
                          source: edge.v,
                          target: edge.w,
                        });
                        showTooltip({
                          tooltipLeft: evt.clientX,
                          tooltipTop: evt.clientY - 10,
                          tooltipData: {
                            type: 'edge',
                            source: edge.v,
                            target: edge.w,
                            count: edge.data.count,
                            latency: edge.data.latencyMsP50,
                            reverse: isReverse,
                          },
                        });
                      }}
                      onMouseLeave={() => {
                        interactionHandlers.setHoverEdge(null);
                        hideTooltip();
                      }}
                    />
                  );
                })}

                {/* Render nodes */}
                {layout.nodes.map((node) => {
                  const isDimmed = isNodeDimmed(
                    node.id,
                    interactionState.selected,
                    data.edges
                  );
                  const strokeColor = isDimmed
                    ? '#E5E7EB'
                    : (groupColors.get(node.group || 'default') || '#374151');

                  return (
                    <GraphNode
                      key={node.id}
                      node={node}
                      isDimmed={isDimmed}
                      strokeColor={strokeColor}
                      onClick={(evt) => {
                        const isMultiSelect = evt.metaKey || evt.ctrlKey;
                        interactionHandlers.toggleNodeSelection(node.id, isMultiSelect);
                        onNodeClick?.(node.id);
                      }}
                      onMouseEnter={(evt) => {
                        interactionHandlers.setHoverNode(node.id);
                        showTooltip({
                          tooltipLeft: evt.clientX,
                          tooltipTop: evt.clientY - 10,
                          tooltipData: {
                            type: 'node',
                            id: node.id,
                            label: node.label || node.id,
                            status: node.status,
                            group: node.group,
                          },
                        });
                      }}
                      onMouseLeave={() => {
                        interactionHandlers.setHoverNode(null);
                        hideTooltip();
                      }}
                    />
                  );
                })}
              </g>
            </svg>

            {/* Zoom controls */}
            <GraphControls
              onReset={zoom.reset}
              onZoomIn={() => {
                const center = { x: viewportWidth / 2, y: viewportHeight / 2 };
                zoom.scale({
                  scaleX: ZOOM_CONFIG.SCALE_INCREMENT,
                  scaleY: ZOOM_CONFIG.SCALE_INCREMENT,
                  point: center,
                });
              }}
              onZoomOut={() => {
                const center = { x: viewportWidth / 2, y: viewportHeight / 2 };
                zoom.scale({
                  scaleX: ZOOM_CONFIG.SCALE_DECREMENT,
                  scaleY: ZOOM_CONFIG.SCALE_DECREMENT,
                  point: center,
                });
              }}
            />

            {/* Tooltip */}
            {tooltipData && (
              <GraphTooltip
                data={tooltipData}
                top={tooltipTop}
                left={tooltipLeft}
              />
            )}
          </div>
          );
        }}
      </Zoom>

      {/* Legend */}
      <GraphLegend />
    </div>
  );
}
