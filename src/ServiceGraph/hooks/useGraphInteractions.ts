/**
 * Hook to manage graph interaction state (selection, hover)
 */

import { useState } from 'react';
import type { HoverEdge } from '../types';

export interface GraphInteractionState {
  selected: Set<string>;
  hoverEdge: HoverEdge | null;
  hoverNode: string | null;
}

export interface GraphInteractionHandlers {
  setSelected: (selected: Set<string>) => void;
  setHoverEdge: (edge: HoverEdge | null) => void;
  setHoverNode: (nodeId: string | null) => void;
  toggleNodeSelection: (nodeId: string, isMultiSelect: boolean) => void;
}

export function useGraphInteractions() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [hoverEdge, setHoverEdge] = useState<HoverEdge | null>(null);
  const [hoverNode, setHoverNode] = useState<string | null>(null);

  const toggleNodeSelection = (nodeId: string, isMultiSelect: boolean) => {
    const next = new Set(selected);
    
    if (isMultiSelect) {
      // Multi-select mode (Cmd/Ctrl + click)
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
    } else {
      // Single select mode
      if (next.size === 1 && next.has(nodeId)) {
        // Clicking the same node again deselects it
        next.clear();
      } else {
        // Select only this node
        next.clear();
        next.add(nodeId);
      }
    }
    
    setSelected(next);
  };

  return {
    state: {
      selected,
      hoverEdge,
      hoverNode,
    },
    handlers: {
      setSelected,
      setHoverEdge,
      setHoverNode,
      toggleNodeSelection,
    },
  };
}

