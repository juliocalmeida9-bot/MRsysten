import React from 'react';
import { Vector3, Color3, Color4 } from '@babylonjs/core/Maths/math';
import { useEnvironment3D, MODES } from '../../context/Environment3DContext';

export default function FurniturePiece({ piece, moduleId }) {
  const { 
    currentMode, 
    selectedPieceId, 
    setSelectedPieceId,
    selectedModuleId
  } = useEnvironment3D();

  const isSelected = selectedPieceId === piece.id;
  const isModuleSelected = selectedModuleId === moduleId;

  // Determine target position based on mode
  const isExploded = currentMode === MODES.EXPLODED;
  
  const targetPos = isExploded 
    ? new Vector3((piece.pos[0]||0) * 1.5, (piece.pos[1]||0) * 1.5, (piece.pos[2]||0) * 1.5)
    : new Vector3(piece.pos[0]||0, piece.pos[1]||0, piece.pos[2]||0);

  const handleClick = (e) => {
    setSelectedPieceId(piece.id);
  };

  // Determine material based on mode
  const isTechnical = currentMode === MODES.TECHNICAL;
  const colorHex = isTechnical ? '#d3d3d3' : (piece.color || '#ffffff');
  const wireframe = isTechnical;
  const alpha = isTechnical ? 0.7 : 1;

  // Babylon geometry size uses width, height, depth or size.
  // Assuming piece.geometry is [width, height, depth]
  const width = piece.geometry ? piece.geometry[0] : 1;
  const height = piece.geometry ? piece.geometry[1] : 1;
  const depth = piece.geometry ? piece.geometry[2] : 1;

  return (
    <box 
      name={`piece-${piece.id}`}
      position={targetPos}
      onPointerDown={handleClick}
      width={width}
      height={height}
      depth={depth}
      enableEdgesRendering={isSelected || isTechnical}
      edgesWidth={isSelected ? 4.0 : 1.5}
      edgesColor={isSelected ? Color4.FromHexString("#00f2ffFF") : Color4.FromHexString("#ffffff44")}
      showBoundingBox={isSelected}
      isPickable={true}
    >
      <standardMaterial 
        name={`piece-mat-${piece.id}`}
        diffuseColor={Color3.FromHexString(isSelected ? '#a8d5ff' : colorHex)} 
        wireframe={wireframe}
        alpha={alpha}
      />
    </box>
  );
}
