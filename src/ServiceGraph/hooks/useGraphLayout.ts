/**
 * Hook to compute graph layout using dagre
 * 
 * Dagre is an automatic graph layout library that arranges nodes and edges
 * in a hierarchical structure. This hook:
 * 1. Takes raw node/edge data
 * 2. Computes optimal positions for each node
 * 3. Calculates edge paths (with bend points)
 * 4. Returns positioned nodes and edges ready for rendering
 */

import { useMemo } from 'react';
import dagre from 'dagre';
import type { GraphData, GraphLayout, Edge } from '../types';
import { GRAPH_CONFIG } from '../constants';

export function useGraphLayout(
  data: GraphData,
  rankdir: 'LR' | 'RL' | 'TB' | 'BT' // LR = Left-to-Right, TB = Top-to-Bottom, etc.
): GraphLayout {
  return useMemo(() => {
    // Create a new directed graph instance
    const graph = new dagre.graphlib.Graph();
    
    // Configure the layout algorithm
    graph.setGraph({
      rankdir,                          // Direction: LR (left-right), TB (top-bottom), etc.
      nodesep: GRAPH_CONFIG.NODES_SEP,  // Horizontal space between nodes in same rank (48px)
      ranksep: GRAPH_CONFIG.RANK_SEP,   // Vertical space between ranks/layers (96px)
      marginx: GRAPH_CONFIG.MARGIN,     // Left/right margin around entire graph (40px)
      marginy: GRAPH_CONFIG.MARGIN,     // Top/bottom margin around entire graph (40px)
    });
    
    // Set default edge label (empty object - we don't use edge labels)
    graph.setDefaultEdgeLabel(() => ({}));

    // Add all nodes to the graph with their dimensions
    // Dagre needs to know node sizes to avoid overlaps
    data.nodes.forEach(node => {
      graph.setNode(node.id, {
        width: GRAPH_CONFIG.NODE_WIDTH,   // 160px
        height: GRAPH_CONFIG.NODE_HEIGHT, // 48px
        ...node,                          // Include all node properties (label, status, etc.)
      });
    });

    // Add all edges (connections between nodes)
    data.edges.forEach(edge => {
      graph.setEdge(edge.source, edge.target, { ...edge });
    });

    // Run the layout algorithm!
    // This mutates the graph, adding x/y coordinates to nodes
    // and path points to edges
    dagre.layout(graph);

    // Calculate bounding box (the rectangle that contains all nodes)
    // This is used later for fit-to-screen calculations
    // Initialize with extreme values that will be replaced
    let minX = Infinity;   // Leftmost point
    let minY = Infinity;   // Topmost point
    let maxX = -Infinity;  // Rightmost point
    let maxY = -Infinity;  // Bottommost point

    graph.nodes().forEach(id => {
      const node = graph.node(id);
      // Node coordinates are at center, so we calculate edges
      minX = Math.min(minX, node.x - node.width / 2);   // Left edge of node
      minY = Math.min(minY, node.y - node.height / 2);  // Top edge of node
      maxX = Math.max(maxX, node.x + node.width / 2);   // Right edge of node
      maxY = Math.max(maxY, node.y + node.height / 2);  // Bottom edge of node
    });

    // Extract nodes with their computed positions
    // Dagre adds x, y coordinates to each node
    const nodes = graph.nodes().map(id => ({
      id,
      ...graph.node(id), // Includes: x, y, width, height, label, status, group
    }));

    // Extract edges with their computed paths
    // Dagre calculates bend points for curved edges
    const edges = graph.edges().map(edge => {
      const edgeData = graph.edge(edge);
      return {
        v: edge.v,                          // Source node id
        w: edge.w,                          // Target node id
        points: edgeData.points,            // Array of {x, y} points for the edge path
        data: edgeData as unknown as Edge,  // Original edge data (count, latency, etc.)
      };
    });

    return {
      nodes,  // Positioned nodes with x, y coordinates
      edges,  // Edges with path points for rendering curves
      bbox: { minX, minY, maxX, maxY },  // Bounding box for fit-to-screen
    };
  }, [data, rankdir]); // Recalculate when data or direction changes
}

