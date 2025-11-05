/**
 * GraphControls component - zoom controls for the graph
 */

import styled from 'styled-components';

const Controls = styled.div`
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  gap: 0.5rem;
  z-index: 10;
`;

const Button = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  background: white;
  border: 1px solid #d1d5db;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: #f3f4f6;
    border-color: #9ca3af;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  }
  
  &:active {
    background: #e5e7eb;
    transform: translateY(1px);
  }
`;

interface GraphControlsProps {
  onReset: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export function GraphControls({ onReset, onZoomIn, onZoomOut }: GraphControlsProps) {
  return (
    <Controls>
      <Button onClick={onReset}>Reset</Button>
      <Button onClick={onZoomIn}>Zoom in</Button>
      <Button onClick={onZoomOut}>Zoom out</Button>
    </Controls>
  );
}

