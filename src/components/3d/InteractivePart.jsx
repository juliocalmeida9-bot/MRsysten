import React, { useState } from 'react';
import { Vector3, Color3, Color4 } from '@babylonjs/core/Maths/math';

export default function InteractivePart({ 
  part, 
  isSelected, 
  onSelect, 
  showLabels = true, 
  forceOpen = false,
  hidden = false 
}) {
  const [isOpen, setIsOpen] = useState(false);

  if (hidden) return null;

  const scale = 0.001;
  const geo = part.geometry ? part.geometry.map(v => v * scale) : [1, 1, 1];
  
  const basePos = [
    (part.position?.x || 0) * scale,
    (part.position?.y || 0) * scale,
    (part.position?.z || 0) * scale
  ];

  const getOpenPosition = () => {
    if (part.interactive === 'none' || !part.interactive) return basePos;
    
    const amount = (part.slide_amount || 500) * scale;
    const axis = part.slide_axis || 'z';
    
    const newPos = [...basePos];
    if (axis === 'x') newPos[0] += amount;
    if (axis === 'y') newPos[1] += amount;
    if (axis === 'z') newPos[2] += amount;
    
    return newPos;
  };

  const isActuallyOpen = isOpen || forceOpen;
  
  const currentPosArray = isActuallyOpen ? getOpenPosition() : basePos;
  const currentPos = new Vector3(currentPosArray[0], currentPosArray[1], currentPosArray[2]);
  
  const currentRotArray = isActuallyOpen && part.interactive === 'hinged_door' 
    ? [0, (part.hinge_side === 'right' ? -Math.PI / 2 : Math.PI / 2), 0] 
    : [0, 0, 0];
  const currentRot = new Vector3(currentRotArray[0], currentRotArray[1], currentRotArray[2]);

  const handleClick = (e) => {
    if (e.event) e.event.stopPropagation();
    
    if (part.interactive && part.interactive !== 'none') {
      setIsOpen(prev => !prev);
    }
    
    if (onSelect) onSelect(part.id);
  };

  const type = part.material_type || 'mdf';
  let matProps = {};
  
  switch (type) {
    case 'mirror':
      matProps = { color: '#ffffff', metalness: 1, roughness: 0 };
      break;
    case 'glass':
      matProps = { color: part.color || '#88ccff', metalness: 0.1, roughness: 0.05, alpha: 0.3 };
      break;
    case 'metal':
      matProps = { color: part.color || '#888888', metalness: 1, roughness: 0.1 };
      break;
    default:
      matProps = { color: part.color || '#8b7d72', metalness: part.metalness ?? 0.1, roughness: part.roughness ?? 0.1 };
  }

  const isInteractive = part.interactive && part.interactive !== 'none';
  const highlightColor = isSelected ? '#5ec4ff' : matProps.color;
  
  return (
    <transformNode name={`transform-${part.id}`} position={currentPos} rotation={currentRot}>
      <box 
        name={`mesh-${part.id}`}
        width={geo[0]} 
        height={geo[1]} 
        depth={geo[2]}
        onPointerDown={handleClick}
        enableEdgesRendering={isSelected}
        edgesWidth={isSelected ? 4 : 1.5}
        edgesColor={isSelected ? Color4.FromHexString("#00f2ffFF") : Color4.FromHexString("#ffffff44")}
        showBoundingBox={isSelected}
        isPickable={true} // The main mesh must be pickable
      >
        <pbrMaterial 
          name={`mat-${part.id}`}
          albedoColor={Color3.FromHexString(isSelected ? highlightColor : matProps.color)}
          metallic={matProps.metalness}
          roughness={matProps.roughness}
          alpha={matProps.alpha ?? 1}
          emissiveColor={part.emissive ? Color3.FromHexString(part.emissive_color || '#fff4d6') : Color3.Black()}
        />
      </box>
    </transformNode>
  );
}
