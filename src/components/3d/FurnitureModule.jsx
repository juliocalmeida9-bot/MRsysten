import React from 'react';
import { Vector3, Color3, Color4 } from '@babylonjs/core/Maths/math';
import FurniturePiece from './FurniturePiece';
import { useEnvironment3D } from '../../context/Environment3DContext';

export default function FurnitureModule({ module }) {
  const { setSelectedModuleId, setSelectedPieceId, selectedModuleId, currentMode } = useEnvironment3D();

  const isSelected = selectedModuleId === module.id;

  const handlePointerDown = (e) => {
    setSelectedModuleId(module.id);
    setSelectedPieceId(null);
  };

  const position = new Vector3(
    module.position[0] || 0,
    module.position[1] || 0,
    module.position[2] || 0
  );

  // Calculate Module Bounding Box
  const getModuleBounds = (pieces) => {
    if (!pieces || pieces.length === 0) return { width: 1, height: 1, depth: 1, center: [0, 0, 0] };
    
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    pieces.forEach(p => {
      const pPos = p.pos || [0,0,0];
      const pGeo = p.geometry || [1,1,1];
      
      const pMinX = pPos[0] - pGeo[0] / 2;
      const pMaxX = pPos[0] + pGeo[0] / 2;
      const pMinY = pPos[1] - pGeo[1] / 2;
      const pMaxY = pPos[1] + pGeo[1] / 2;
      const pMinZ = pPos[2] - pGeo[2] / 2;
      const pMaxZ = pPos[2] + pGeo[2] / 2;

      minX = Math.min(minX, pMinX);
      maxX = Math.max(maxX, pMaxX);
      minY = Math.min(minY, pMinY);
      maxY = Math.max(maxY, pMaxY);
      minZ = Math.min(minZ, pMinZ);
      maxZ = Math.max(maxZ, pMaxZ);
    });

    return {
      width: maxX - minX,
      height: maxY - minY,
      depth: maxZ - minZ,
      center: [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2]
    };
  };

  const bounds = getModuleBounds(module.pieces);

  return (
    <transformNode 
      name={`module-${module.id}`} 
      position={position} 
    >
      {/* IMAGINARY ORIENTATION BOX (OPENGL STYLE) */}
      {isSelected && (
        <box 
          name={`bounds-${module.id}`}
          width={bounds.width + 0.1}
          height={bounds.height + 0.1}
          depth={bounds.depth + 0.1}
          position={new Vector3(bounds.center[0], bounds.center[1], bounds.center[2])}
          enableEdgesRendering={true}
          edgesWidth={2}
          edgesColor={Color4.FromHexString("#00f2ff44")}
          isPickable={false}
        >
          <standardMaterial 
            name={`bounds-mat-${module.id}`} 
            alpha={0.05} 
            diffuseColor={Color3.FromHexString("#00f2ff")}
            specularColor={Color3.Black()}
          />
        </box>
      )}

      <transformNode name={`content-${module.id}`} onPointerDown={handlePointerDown}>
        {module.pieces && module.pieces.map(piece => (
          <FurniturePiece 
            key={piece.id} 
            piece={piece} 
            moduleId={module.id} 
          />
        ))}
      </transformNode>
    </transformNode>
  );
}
