/**
 * Hook to calculate fit-to-screen transformation
 * 
 * This hook computes the scale and translation values needed to:
 * 1. Fit all graph nodes within the visible viewport
 * 2. Center the graph content
 * 3. Add appropriate padding around the edges
 */

import { useMemo } from 'react';
import type { GraphLayout } from '../types';
import { GRAPH_CONFIG } from '../constants';

export interface GraphFitTransform {
  scale: number;        // Zoom level to fit content
  translate: {
    x: number;          // Horizontal offset to center
    y: number;          // Vertical offset to center
  };
}

export function useGraphFit(
  layout: GraphLayout,
  containerWidth: number,
  containerHeight: number
): GraphFitTransform {
  return useMemo(() => {
    // Add padding around the graph for visual breathing room
    const padding = GRAPH_CONFIG.PADDING;
    
    // Calculate the total size of graph content including padding
    // bbox contains the min/max coordinates of all nodes
    const contentWidth = (layout.bbox.maxX - layout.bbox.minX) + padding * 2;
    const contentHeight = (layout.bbox.maxY - layout.bbox.minY) + padding * 2;
    
    // Calculate scale to fit content in viewport
    // We need to scale differently for width vs height, then use the smaller one
    // to ensure everything fits
    const scaleX = containerWidth / contentWidth;   // Scale to fit width
    const scaleY = containerHeight / contentHeight; // Scale to fit height
    
    // Use the smaller scale (most constraining dimension)
    // Constrain between 0.1 (min zoom out) and 1.5 (max zoom in)
    const scale = Math.min(
      Math.max(0.1, Math.min(scaleX, scaleY)),
      1.5
    );
    
    // Calculate translation to center content in the viewport
    // Formula: (viewport size - scaled content size) / 2 - (origin offset * scale)
    
    // Center horizontally:
    // - First term centers the scaled content
    // - Second term accounts for the graph's coordinate origin (minX)
    const translateX = (containerWidth - (contentWidth * scale)) / 2 
                      - (layout.bbox.minX - padding) * scale;
    
    // Center vertically (same logic as X)
    const translateY = (containerHeight - (contentHeight * scale)) / 2 
                      - (layout.bbox.minY - padding) * scale;
    
    return {
      scale,
      translate: { x: translateX, y: translateY },
    };
  }, [layout, containerWidth, containerHeight]);
}

