/**
 * GraphLegend component - displays legend for node statuses and edge meanings
 */

import React from 'react';
import styled from 'styled-components';

const Legend = styled.div`
  position: absolute;
  bottom: 12px;
  left: 16px;
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.875rem;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Dot = styled.span<{ color: string }>`
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${(p) => p.color};
`;

export function GraphLegend() {
  return (
    <Legend>
      <LegendItem>
        <Dot color="#10b981" /> healthy
      </LegendItem>
      <LegendItem>
        <Dot color="#f59e0b" /> degraded
      </LegendItem>
      <LegendItem>
        <Dot color="#ef4444" /> down
      </LegendItem>
      <LegendItem style={{ color: '#6b7280' }}>
        Edge thickness = traffic volume · dashed red = reverse/back edge
      </LegendItem>
    </Legend>
  );
}

