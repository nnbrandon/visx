/**
 * ServiceGraph module barrel export
 * 
 * This provides a clean public API for the ServiceGraph component
 */

// Main component and demo
export { default, ServiceGraph } from './ServiceGraph';

// Types (for consumers who need them)
export type {
  Node,
  Edge,
  GraphData,
  ServiceGraphProps,
  NodeStatus,
} from './types';

// Constants (for customization if needed)
export { GRAPH_CONFIG, STATUS_COLORS } from './constants';

