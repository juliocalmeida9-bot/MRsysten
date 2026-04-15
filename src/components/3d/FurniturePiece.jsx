import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring, a } from '@react-spring/three';
import { Html, Edges } from '@react-three/drei';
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
  
  // Calculate explosion direction (simplified: move away from center based on its position)
  // Multiply position by a factor to spread out
  const targetPos = isExploded 
    ? [piece.pos[0] * 1.5, piece.pos[1] * 1.5, piece.pos[2] * 1.5]
    : piece.pos;

  const { position } = useSpring({
    position: targetPos,
    config: { mass: 1, tension: 170, friction: 26 }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    setSelectedPieceId(piece.id);
  };

  // Determine material based on mode
  const isTechnical = currentMode === MODES.TECHNICAL;
  const color = isTechnical ? '#d3d3d3' : (piece.color || '#ffffff');
  const wireframe = isTechnical;
  const opacity = isTechnical ? 0.7 : 1;
  const transparent = isTechnical;

  return (
    <a.mesh 
      position={position}
      onClick={handleClick}
      castShadow
      receiveShadow
    >
      <boxGeometry args={piece.geometry} />
      <meshStandardMaterial 
        color={isSelected ? '#a8d5ff' : color} 
        wireframe={wireframe}
        opacity={opacity}
        transparent={transparent}
        roughness={0.8}
      />
      
      {/* Edge highlighting if selected or technical mode */}
      {(isSelected || isTechnical) && (
        <Edges
          linewidth={2}
          threshold={15}
          color={isSelected ? '#007bff' : '#333333'}
        />
      )}

      {/* HTML Tag when selected */}
      {isSelected && (
        <Html distanceFactor={15} position={[0, 0, piece.geometry[2]/2 + 0.1]} center>
          <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200 pointer-events-none w-48">
            <h4 className="font-bold text-gray-800 text-sm mb-1">{piece.name}</h4>
            <p className="text-xs text-gray-600">Medidas: {piece.size}mm</p>
            <p className="text-xs text-gray-600 mb-2">Material: {piece.material}</p>
            {/* Simple QR Code placeholder for now */}
            <div className="bg-gray-100 p-2 text-center rounded text-xs border border-dashed border-gray-300">
              [ QR CODE AQUI ]
            </div>
          </div>
        </Html>
      )}
    </a.mesh>
  );
}
