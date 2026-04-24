import React, { useState } from 'react';
import { Engine, Scene } from 'react-babylonjs';
import { Vector3, Color3, Color4 } from '@babylonjs/core/Maths/math';
import '@babylonjs/core/Cameras/arcRotateCamera';
import '@babylonjs/core/Lights/hemisphericLight';
import '@babylonjs/core/Lights/directionalLight';
import '@babylonjs/core/Materials/standardMaterial';
import '@babylonjs/core/Materials/PBR/pbrMaterial';
import '@babylonjs/core/Meshes/meshBuilder';
import InteractivePart from './InteractivePart';

const SCALE = 0.001; 

function Room({ room }) {
  if (!room) return null;

  const w = (room.width || 4000) * SCALE;
  const d = (room.depth || 4000) * SCALE;
  const h = (room.height || 2600) * SCALE;

  const floorColorHex = room.floor_color || '#c4a882';
  const wallColorHex = room.wall_color || '#f2f0ed';

  return (
    <transformNode name="room">
      <ground name="floor" width={w} height={d} position={new Vector3(w / 2, 0, d / 2)} receiveShadows={true}>
        <pbrMaterial 
          name="floorMat" 
          albedoColor={Color3.FromHexString(floorColorHex)} 
          metallic={0.1} 
          roughness={0.1} 
        />
      </ground>

      <box name="wall-front" width={w} height={h} depth={0.05} position={new Vector3(w / 2, h / 2, 0)}>
        <pbrMaterial name="wallMat" albedoColor={Color3.FromHexString(wallColorHex)} roughness={0.8} metallic={0} />
      </box>

      <box name="wall-back" width={w} height={h} depth={0.05} position={new Vector3(w / 2, h / 2, d)}>
        <pbrMaterial name="wallMat2" albedoColor={Color3.FromHexString(wallColorHex)} roughness={0.8} metallic={0} />
      </box>

      {/* left wall */}
      <box name="wall-left" width={0.05} height={h} depth={d} position={new Vector3(0, h / 2, d / 2)}>
        <pbrMaterial name="wallMat3" albedoColor={Color3.FromHexString(wallColorHex)} roughness={0.8} metallic={0} />
      </box>

      {/* right wall */}
      <box name="wall-right" width={0.05} height={h} depth={d} position={new Vector3(w, h / 2, d / 2)}>
        <pbrMaterial name="wallMat4" albedoColor={Color3.FromHexString(wallColorHex)} roughness={0.8} metallic={0} />
      </box>
    </transformNode>
  );
}

export default function BedroomScene({ sceneData, selectedPartId, onSelectPart }) {
  if (!sceneData) return <div className="p-8 text-center text-white">Carregando cena...</div>;

  const room = sceneData.room;
  const modules = sceneData.modules || [];
  
  const w = (room?.width || 4000) * SCALE;
  const d = (room?.depth || 4000) * SCALE;
  const camDistance = Math.max(w, d) * 1.5;

  const [allOpen, setAllOpen] = useState(false);
  const [hideDoors, setHideDoors] = useState(false);
  const [hideShell, setHideShell] = useState(false);

  // Floating UI equivalent
  const FunctionalUI = () => (
    <div style={{
      position: 'absolute',
      bottom: '30px',
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      gap: '12px',
      zIndex: 1000,
      background: 'rgba(15, 16, 20, 0.8)',
      backdropFilter: 'blur(12px)',
      padding: '12px 20px',
      borderRadius: '50px',
      boxShadow: '0 15px 35px rgba(0,0,0,0.4)',
    }}>
      <button onClick={() => setAllOpen(!allOpen)} className={`px-4 py-2 font-bold rounded-full text-white text-xs uppercase ${allOpen ? 'bg-red-500' : 'bg-blue-500'}`}>
        {allOpen ? 'Fechar Tudo' : 'Abrir Tudo'}
      </button>
      <button onClick={() => setHideDoors(!hideDoors)} className={`px-4 py-2 font-bold rounded-full text-white text-xs uppercase ${hideDoors ? 'bg-green-500' : 'bg-gray-600'}`}>
        {hideDoors ? 'Mostrar Portas' : 'Esconder Portas'}
      </button>
      <button onClick={() => setHideShell(!hideShell)} className={`px-4 py-2 font-bold rounded-full text-white text-xs uppercase ${hideShell ? 'bg-green-500' : 'bg-gray-600'}`}>
        {hideShell ? 'Mostrar Envoltório' : 'Esconder Envoltório'}
      </button>
    </div>
  );

  return (
    <div style={{ width: '100%', height: '100%', minHeight: '600px', position: 'relative' }}>
      <FunctionalUI />
      <Engine antialias adaptToDeviceRatio canvasId="babylonJSBedroom">
        <Scene clearColor={Color4.FromHexString("#f8f9faFF")}>
          <arcRotateCamera 
            name="camera" 
            alpha={Math.PI / 4} 
            beta={Math.PI / 3} 
            radius={camDistance} 
            target={new Vector3(w/2, 1, d/2)} 
            lowerRadiusLimit={1}
            upperRadiusLimit={camDistance * 2}
          />
          
          <hemisphericLight name="light1" intensity={1.2} direction={Vector3.Up()} />
          
          <directionalLight 
            name="dirLight" 
            direction={new Vector3(-1, -2, -1)} 
            position={new Vector3(15, 20, 15)} 
            intensity={2} 
          >
            <shadowGenerator mapSize={2048} useBlurExponentialShadowMap={true} blurKernel={32} />
          </directionalLight>

          <Room room={room} />

          {modules.map(module => {
            const modPos = new Vector3(
              (module.position?.x || 0) * SCALE, 
              (module.position?.y || 0) * SCALE, 
              (module.position?.z || 0) * SCALE
            );
            return (
              <transformNode key={module.id} name={`mod-${module.id}`} position={modPos}>
                {module.parts?.map(part => {
                  const isHidden = (hideDoors && part.is_door) || (hideShell && part.is_shell);
                  return (
                    <InteractivePart 
                      key={part.id} 
                      part={part} 
                      isSelected={selectedPartId === part.id}
                      onSelect={onSelectPart}
                      forceOpen={allOpen}
                      hidden={isHidden}
                    />
                  );
                })}
              </transformNode>
            );
          })}
          
          <defaultRenderingPipeline hdr={true} bloomEnabled={true} bloomThreshold={0.8} />

        </Scene>
      </Engine>
    </div>
  );
}
