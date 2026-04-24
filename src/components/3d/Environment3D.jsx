import React from 'react';
import { Engine, Scene } from 'react-babylonjs';
import { Vector3, Color3, Color4 } from '@babylonjs/core/Maths/math';
import '@babylonjs/core/Cameras/arcRotateCamera';
import '@babylonjs/core/Lights/hemisphericLight';
import '@babylonjs/core/Lights/directionalLight';
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent'; // required side-effect
import '@babylonjs/core/Materials/standardMaterial';
import '@babylonjs/core/Meshes/meshBuilder';
import '@babylonjs/core/Rendering/edgesRenderer';
import FurnitureModule from './FurnitureModule';
import SceneInteraction from './SceneInteraction';
import { useEnvironment3D } from '../../context/Environment3DContext';

/* ─── Room shell — receives props, no hooks ─────────────────────────── */
function Room({ roomConfig }) {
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

/* ─── Fixtures — receives props, no hooks ───────────────────────────── */
function Fixtures({ fixtures }) {
  const f = fixtures || {};
  return (
    <>
      {/* BED */}
      {f.bed && (
        <transformNode name="bedGroup" position={new Vector3(3, -3.5, -3)}>
          <box name="bedFrame" width={4.2} height={0.55} depth={6.2}>
            <standardMaterial name="frameMat" diffuseColor={Color3.FromHexString('#b8a99a')} specularColor={Color3.Black()} />
          </box>
          <box name="mattress" width={3.9} height={0.5} depth={5.9} position={new Vector3(0, 0.5, 0)}>
            <standardMaterial name="mattressMat" diffuseColor={Color3.FromHexString('#f0ebe6')} specularColor={Color3.Black()} />
          </box>
          <box name="duvet" width={3.8} height={0.25} depth={4.5} position={new Vector3(0, 0.88, 0.5)}>
            <standardMaterial name="duvetMat" diffuseColor={Color3.FromHexString('#dce5ef')} specularColor={Color3.Black()} />
          </box>
          <box name="pillow1" width={1.4} height={0.35} depth={0.9} position={new Vector3(-1, 0.88, -2.3)}>
            <standardMaterial name="pillowMat1" diffuseColor={Color3.FromHexString('#ffffff')} specularColor={Color3.Black()} />
          </box>
          <box name="pillow2" width={1.4} height={0.35} depth={0.9} position={new Vector3( 1, 0.88, -2.3)}>
            <standardMaterial name="pillowMat2" diffuseColor={Color3.FromHexString('#ecf0f1')} specularColor={Color3.Black()} />
          </box>
          <box name="headboard" width={4.4} height={2.8} depth={0.3} position={new Vector3(0, 1.8, -3.25)}>
            <standardMaterial name="headMat" diffuseColor={Color3.FromHexString('#1e293b')} specularColor={Color3.Black()} />
          </box>
          {[[-2,-3.25],[2,-3.25],[-2,3],[2,3]].map(([x,z],i) => (
            <cylinder key={i} name={`bLeg${i}`} height={0.5} diameter={0.12} position={new Vector3(x,-0.5,z)}>
              <standardMaterial name={`bLegMat${i}`} diffuseColor={Color3.FromHexString('#4a3728')} specularColor={Color3.Black()} />
            </cylinder>
          ))}
        </transformNode>
      )}

      {/* SOFA */}
      {f.sofa && (
        <transformNode name="sofaGroup" position={new Vector3(-5, -3.5, 4)}>
          <box name="sofaBody" width={6.8} height={1.0} depth={2.4}>
            <standardMaterial name="sofaBodyMat" diffuseColor={Color3.FromHexString('#4b5563')} specularColor={Color3.Black()} />
          </box>
          <box name="sofaBack" width={6.8} height={1.6} depth={0.5} position={new Vector3(0, 1.3, -1.0)}>
            <standardMaterial name="sofaBackMat" diffuseColor={Color3.FromHexString('#374151')} specularColor={Color3.Black()} />
          </box>
          <box name="sofaArmL" width={0.4} height={1.2} depth={2.4} position={new Vector3(-3.4, 0.6, 0)}>
            <standardMaterial name="armLMat" diffuseColor={Color3.FromHexString('#374151')} specularColor={Color3.Black()} />
          </box>
          <box name="sofaArmR" width={0.4} height={1.2} depth={2.4} position={new Vector3( 3.4, 0.6, 0)}>
            <standardMaterial name="armRMat" diffuseColor={Color3.FromHexString('#374151')} specularColor={Color3.Black()} />
          </box>
          {[-2.1, 0, 2.1].map((x,i) => (
            <box key={i} name={`cush${i}`} width={2.0} height={0.6} depth={1.8} position={new Vector3(x, 0.8, 0)}>
              <standardMaterial name={`cushMat${i}`} diffuseColor={Color3.FromHexString('#6b7280')} specularColor={Color3.Black()} />
            </box>
          ))}
        </transformNode>
      )}

      {/* CLOTHES RACK */}
      {f.clothes && (
        <transformNode name="clothesGroup" position={new Vector3(-8, -3.5, -4)}>
          <cylinder name="poleL" height={5.5} diameter={0.1} position={new Vector3(-1.2, 2.75, 0)}>
            <standardMaterial name="poleLMat" diffuseColor={Color3.FromHexString('#94a3b8')} specularColor={Color3.FromHexString('#ffffff')} />
          </cylinder>
          <cylinder name="poleR" height={5.5} diameter={0.1} position={new Vector3( 1.2, 2.75, 0)}>
            <standardMaterial name="poleRMat" diffuseColor={Color3.FromHexString('#94a3b8')} specularColor={Color3.FromHexString('#ffffff')} />
          </cylinder>
          <cylinder name="bar" height={2.6} diameter={0.06} rotation={new Vector3(0, 0, Math.PI/2)} position={new Vector3(0, 4.8, 0)}>
            <standardMaterial name="barMat" diffuseColor={Color3.FromHexString('#cbd5e1')} specularColor={Color3.FromHexString('#ffffff')} />
          </cylinder>
          {[-0.9,-0.3,0.3,0.9].map((x,i) => (
            <box key={i} name={`cloth${i}`} width={0.5} height={1.6} depth={0.15} position={new Vector3(x, 3.8, 0)}>
              <standardMaterial name={`clothMat${i}`} diffuseColor={Color3.FromHexString(i%2===0?'#1e293b':'#dbeafe')} specularColor={Color3.Black()} />
            </box>
          ))}
        </transformNode>
      )}

      {/* LAMP */}
      {f.lamp && (
        <transformNode name="lampGroup" position={new Vector3(7, -3.5, -5)}>
          <cylinder name="lampBase" height={0.12} diameter={0.5}>
            <standardMaterial name="lampBaseMat" diffuseColor={Color3.FromHexString('#1e293b')} specularColor={Color3.Black()} />
          </cylinder>
          <cylinder name="lampStem" height={5.0} diameter={0.06} position={new Vector3(0, 2.5, 0)}>
            <standardMaterial name="lampStemMat" diffuseColor={Color3.FromHexString('#475569')} specularColor={Color3.Black()} />
          </cylinder>
          <cylinder name="lampShade" height={0.7} diameterTop={0.1} diameterBottom={0.8} position={new Vector3(0, 5.35, 0)}>
            <standardMaterial name="lampShadeMat" diffuseColor={Color3.FromHexString('#fef3c7')} emissiveColor={Color3.FromHexString('#fde68a')} />
          </cylinder>
        </transformNode>
      )}

      {/* WINDOW */}
      {f.window && (
        <transformNode name="windowGroup" position={new Vector3(4, 0.5, -5.92)}>
          <box name="winOuter" width={4.2} height={3.5} depth={0.18}>
            <standardMaterial name="winFrameMat" diffuseColor={Color3.FromHexString('#ffffff')} specularColor={Color3.Black()} />
          </box>
          <box name="winGlass" width={3.8} height={3.1} depth={0.06} position={new Vector3(0,0,0.06)}>
            <standardMaterial name="winGlassMat" diffuseColor={Color3.FromHexString('#bfdbfe')} alpha={0.25} specularColor={Color3.FromHexString('#93c5fd')} />
          </box>
          <box name="winDivH" width={3.8} height={0.08} depth={0.12} position={new Vector3(0,0,0.06)}>
            <standardMaterial name="winDivHMat" diffuseColor={Color3.FromHexString('#ffffff')} />
          </box>
          <box name="winDivV" width={0.08} height={3.1} depth={0.12} position={new Vector3(0,0,0.06)}>
            <standardMaterial name="winDivVMat" diffuseColor={Color3.FromHexString('#ffffff')} />
          </box>
        </transformNode>
      )}

      {/* DOOR */}
      {f.door && (
        <transformNode name="doorGroup" position={new Vector3(-9, -0.25, 3.9)}>
          <box name="doorFrame" width={2.8} height={6.0} depth={0.22}>
            <standardMaterial name="doorFrameMat" diffuseColor={Color3.FromHexString('#78716c')} specularColor={Color3.Black()} />
          </box>
          <box name="doorLeaf" width={2.4} height={5.6} depth={0.12} position={new Vector3(0,0,0.05)}>
            <standardMaterial name="doorLeafMat" diffuseColor={Color3.FromHexString('#4a3728')} specularColor={new Color3(0.1,0.1,0.1)} />
          </box>
          <sphere name="handle" diameter={0.18} position={new Vector3(0.9, 0, 0.17)}>
            <standardMaterial name="handleMat" diffuseColor={Color3.FromHexString('#d4a853')} specularColor={Color3.FromHexString('#fbbf24')} />
          </sphere>
        </transformNode>
      )}

      {/* RUG */}
      {f.rug && (
        <transformNode name="rugGroup" position={new Vector3(0, -3.46, 2)}>
          <box name="rugBorder" width={6.5} height={0.04} depth={5.0}>
            <standardMaterial name="rugBorderMat" diffuseColor={Color3.FromHexString('#92400e')} specularColor={Color3.Black()} />
          </box>
          <box name="rugCenter" width={5.6} height={0.05} depth={4.2} position={new Vector3(0,0.01,0)}>
            <standardMaterial name="rugCenterMat" diffuseColor={Color3.FromHexString('#b45309')} specularColor={Color3.Black()} />
          </box>
          <box name="rugInner" width={4.6} height={0.06} depth={3.2} position={new Vector3(0,0.02,0)}>
            <standardMaterial name="rugInnerMat" diffuseColor={Color3.FromHexString('#d97706')} specularColor={Color3.Black()} />
          </box>
        </transformNode>
      )}

      {/* PLANT */}
      {f.plant && (
        <transformNode name="plantGroup" position={new Vector3(9, -3.5, -4)}>
          <cylinder name="pot" height={0.8} diameterTop={0.7} diameterBottom={0.5}>
            <standardMaterial name="potMat" diffuseColor={Color3.FromHexString('#92400e')} specularColor={Color3.Black()} />
          </cylinder>
          <cylinder name="soil" height={0.12} diameter={0.66} position={new Vector3(0,0.46,0)}>
            <standardMaterial name="soilMat" diffuseColor={Color3.FromHexString('#44403c')} specularColor={Color3.Black()} />
          </cylinder>
          <cylinder name="stem" height={1.4} diameter={0.08} position={new Vector3(0,1.5,0)}>
            <standardMaterial name="stemMat" diffuseColor={Color3.FromHexString('#365314')} specularColor={Color3.Black()} />
          </cylinder>
          <sphere name="foliage1" diameter={2.0} position={new Vector3(0,2.8,0)}>
            <standardMaterial name="foliageMat1" diffuseColor={Color3.FromHexString('#166534')} specularColor={Color3.Black()} />
          </sphere>
          <sphere name="foliage2" diameter={1.5} position={new Vector3(0.6,3.2,0.3)}>
            <standardMaterial name="foliageMat2" diffuseColor={Color3.FromHexString('#15803d')} specularColor={Color3.Black()} />
          </sphere>
        </transformNode>
      )}

      {/* COFFEE TABLE */}
      {f.table && (
        <transformNode name="tableGroup" position={new Vector3(-3, -3.5, 5)}>
          <box name="tabletop" width={3.5} height={0.12} depth={1.6} position={new Vector3(0,1.1,0)}>
            <standardMaterial name="tabletopMat" diffuseColor={Color3.FromHexString('#c19a6b')} specularColor={new Color3(0.1,0.1,0.1)} />
          </box>
          {[[-1.55,-0.6],[1.55,-0.6],[-1.55,0.6],[1.55,0.6]].map(([x,z],i) => (
            <cylinder key={i} name={`tLeg${i}`} height={1.1} diameter={0.1} position={new Vector3(x,0.55,z)}>
              <standardMaterial name={`tLegMat${i}`} diffuseColor={Color3.FromHexString('#1e293b')} specularColor={new Color3(0.3,0.3,0.3)} />
            </cylinder>
          ))}
          <box name="tableShelf" width={3.0} height={0.08} depth={1.3} position={new Vector3(0,0.2,0)}>
            <standardMaterial name="shelfMat" diffuseColor={Color3.FromHexString('#a0785a')} specularColor={Color3.Black()} />
          </box>
        </transformNode>
      )}
    </>
  );
}

/* ─── Main exported component ────────────────────────────────────────── */
export default function Environment3D() {
  // Pull ALL data here at the top level, then pass as props — never use hooks inside Babylon Scene children
  const ctx = useEnvironment3D();
  const { modules, setSelectedPieceId, setSelectedModuleId, fixtures, ledsOn, roomConfig } = ctx;

  const handlePointerMissed = (e) => {
    if (e.pickInfo && e.pickInfo.hit === false) {
      setSelectedPieceId?.(null);
      setSelectedModuleId?.(null);
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', background: '#0f172a' }}>
      <Engine antialias adaptToDeviceRatio canvasId="babylonJS"
        renderOptions={{ preserveDrawingBuffer: true, stencil: true }}>
        <Scene clearColor={Color4.FromHexString('#151e2dFF')} onPointerDown={handlePointerMissed}>

          {/* Camera */}
          <arcRotateCamera
            name="cam" alpha={-Math.PI / 3} beta={Math.PI / 3.5} radius={22}
            target={new Vector3(0, 0, 0)}
            lowerRadiusLimit={6} upperRadiusLimit={40}
            lowerBetaLimit={0.3} upperBetaLimit={Math.PI / 2.05}
          />

          {/* Lights */}
          <hemisphericLight name="amb" intensity={ledsOn ? 0.55 : 0.25} direction={Vector3.Up()} />
          <directionalLight
            name="sun"
            direction={new Vector3(-1, -1.5, 0.8)}
            position={new Vector3(12, 20, -12)}
            intensity={fixtures?.window ? 1.8 : 0.9}
          >
            <shadowGenerator mapSize={1024} useBlurExponentialShadowMap blurKernel={16} />
          </directionalLight>
          {ledsOn && (
            <pointLight name="led" position={new Vector3(0, 4, 0)} intensity={0.5}
              diffuse={Color3.FromHexString('#fff8e7')} />
          )}

          {/* Interaction — GizmoManager lives here, reads toolMode from context */}
          <SceneInteraction />

          {/* Scene content — pass props, no hooks inside */}
          <Room roomConfig={roomConfig} />
          <Fixtures fixtures={fixtures} />

          {modules?.map(mod => (
            <FurnitureModule key={mod.id} module={mod} />
          ))}

        </Scene>
      </Engine>
    </div>
  );
}
