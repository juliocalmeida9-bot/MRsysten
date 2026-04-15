import React from 'react';
import FurniturePiece from './FurniturePiece';
import { useEnvironment3D } from '../../context/Environment3DContext';

export default function FurnitureModule({ module }) {
  const { setSelectedModuleId, selectedModuleId, setSelectedPieceId } = useEnvironment3D();

  const handlePointerDown = (e) => {
    // Only select the module if we clicked on the module background itself without hitting a piece, or if we want group selection.
    // In our case, clicking pieces handles its own selection. Clicking the general module could highlight all.
    e.stopPropagation();
    setSelectedModuleId(module.id);
    setSelectedPieceId(null);
  };

  return (
    <group 
      position={module.position} 
      onPointerDown={handlePointerDown}
    >
      {module.pieces.map(piece => (
        <FurniturePiece 
          key={piece.id} 
          piece={piece} 
          moduleId={module.id} 
        />
      ))}
    </group>
  );
}
