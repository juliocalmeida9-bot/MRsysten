import React from 'react';
import { Vector3, Color3 } from '@babylonjs/core/Maths/math';
import '@babylonjs/core/Materials/standardMaterial';
import '@babylonjs/core/Meshes/meshBuilder';

export default function Room({ roomConfig }) {
  const floorColors = {
    'wood-light': '#c19a6b',
    'concrete':   '#7f8c8d',
    'marble':     '#dce3e8',
    'dark-stone': '#2c3e50',
  };
  const wallHex  = roomConfig?.wallColor || '#e8e8e8';
  const floorHex = floorColors[roomConfig?.floor] || '#c19a6b';

  return (
    <transformNode name="room">
      <ground name="floor" width={24} height={24} position={new Vector3(0, -3.5, 0)} receiveShadows>
        <standardMaterial name="floorMat" diffuseColor={Color3.FromHexString(floorHex)} specularColor={Color3.Black()} />
      </ground>
      <ground name="ceiling" width={24} height={24} position={new Vector3(0, 6.5, 0)} rotation={new Vector3(Math.PI, 0, 0)}>
        <standardMaterial name="ceilMat" diffuseColor={Color3.FromHexString('#f5f5f5')} specularColor={Color3.Black()} />
      </ground>
      <plane name="backWall"  width={24} height={12} position={new Vector3(0, 2.5, -6)} receiveShadows>
        <standardMaterial name="wallMatBack"  diffuseColor={Color3.FromHexString(wallHex)} specularColor={Color3.Black()} />
      </plane>
      <plane name="leftWall"  width={24} height={12} position={new Vector3(-11, 2.5, 3)} rotation={new Vector3(0,  Math.PI / 2, 0)} receiveShadows>
        <standardMaterial name="wallMatLeft"  diffuseColor={Color3.FromHexString(wallHex)} specularColor={Color3.Black()} />
      </plane>
      <plane name="rightWall" width={24} height={12} position={new Vector3( 11, 2.5, 3)} rotation={new Vector3(0, -Math.PI / 2, 0)} receiveShadows>
        <standardMaterial name="wallMatRight" diffuseColor={Color3.FromHexString(wallHex)} specularColor={Color3.Black()} />
      </plane>
    </transformNode>
  );
}
