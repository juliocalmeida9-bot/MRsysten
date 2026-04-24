import React from 'react';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import FurniturePiece from './FurniturePiece';
import { useEnvironment3D } from '../../context/Environment3DContext';

export default function FurnitureModule({ module }) {
  const { setSelectedModuleId, setSelectedPieceId } = useEnvironment3D();

  const handlePointerDown = (e) => {
    // Babylon JS event provides pickInfo
    setSelectedModuleId(module.id);
    setSelectedPieceId(null);
  };

  const position = new Vector3(
    module.position[0] || 0,
    module.position[1] || 0,
    module.position[2] || 0
  );

  return (
    <transformNode 
      name={`module-${module.id}`} 
      position={position} 
      onPointerDown={handlePointerDown}
    >
      {module.pieces && module.pieces.map(piece => (
        <FurniturePiece 
          key={piece.id} 
          piece={piece} 
          moduleId={module.id} 
        />
      ))}
    </transformNode>
  );
}
