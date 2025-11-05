/**
 * GraphTooltip component - displays tooltip for nodes and edges
 */

import styled from 'styled-components';
import { TooltipWithBounds } from '@visx/tooltip';
import type { TooltipData } from '../types';

const TooltipBox = styled(TooltipWithBounds)`
  border-radius: 0.75rem;
  border: 1px solid #e5e7eb;
  background: white;
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

interface GraphTooltipProps {
  data: TooltipData;
  top?: number;
  left?: number;
}

export function GraphTooltip({ data, top, left }: GraphTooltipProps) {
  if (data.type === 'node') {
    return (
      <TooltipBox top={top} left={left}>
        <div>
          <div><strong>{data.label}</strong></div>
          {data.status && <div>Status: {data.status}</div>}
          {data.group && <div>Group: {data.group}</div>}
        </div>
      </TooltipBox>
    );
  }

  // Edge tooltip
  return (
    <TooltipBox top={top} left={left}>
      <div>
        <div><strong>{data.source} → {data.target}</strong></div>
        {typeof data.count === 'number' && (
          <div>Requests/min: {data.count}</div>
        )}
        {typeof data.latency === 'number' && (
          <div>p50 latency: {data.latency} ms</div>
        )}
        {data.reverse && <div>Direction: reverse</div>}
      </div>
    </TooltipBox>
  );
}

