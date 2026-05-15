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

import Room from './Room';
import Fixtures from './Fixtures';

/* ─── Main exported component ────────────────────────────────────────── */
export default function Environment3D() {
  // Pull ALL data here at the top level, then pass as props — never use hooks inside Babylon Scene children
  const ctx = useEnvironment3D();
  const { 
    modules, setSelectedPieceId, setSelectedModuleId, 
    fixtures, ledsOn, roomConfig, 
    renderQuality, setRenderQuality, isRendering, setIsRendering 
  } = ctx;

  const sceneRef = React.useRef(null);

  const handlePointerMissed = (e) => {
    if (e.pickInfo && e.pickInfo.hit === false) {
      setSelectedPieceId?.(null);
      setSelectedModuleId?.(null);
    }
  };

  // Função para disparar a renderização de alta qualidade (Prints)
  const runHighQualityRender = async () => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;
    const engine = scene.getEngine();
    
    setIsRendering(true);
    setRenderQuality('high');

    // Esperar um pouco para as sombras e efeitos carregarem
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      const camera = scene.activeCamera;
      const angles = [
        { alpha: -Math.PI / 3, beta: Math.PI / 3.5, name: 'Angulo_1' },
        { alpha: Math.PI / 3, beta: Math.PI / 3.5, name: 'Angulo_2' },
        { alpha: Math.PI, beta: Math.PI / 2.5, name: 'Angulo_3' }
      ];

      for (const angle of angles) {
        camera.alpha = angle.alpha;
        camera.beta = angle.beta;
        
        // Renderizar frame
        scene.render();
        
        // Tirar Print
        const { Tools } = await import('@babylonjs/core/Misc/tools');
        await new Promise(resolve => {
           Tools.CreateScreenshot(engine, camera, { precision: 2 }, (data) => {
             const link = document.createElement('a');
             link.download = `Render_${angle.name}.png`;
             link.href = data;
             link.click();
             resolve();
           });
        });
        
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } finally {
      setRenderQuality('low');
      setIsRendering(false);
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', background: '#0f172a', position: 'relative' }}>
      
      {/* Botão de Renderização UI */}
      <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 10 }}>
        <button 
          onClick={runHighQualityRender}
          disabled={isRendering}
          className="primary"
          style={{ 
            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
            boxShadow: '0 0 15px rgba(6, 182, 212, 0.4)',
            padding: '10px 20px'
          }}
        >
          {isRendering ? '📸 Renderizando...' : '✨ Renderizar Alta Qualidade'}
        </button>
      </div>

      <Engine antialias={renderQuality === 'high'} adaptToDeviceRatio canvasId="babylonJS"
        renderOptions={{ preserveDrawingBuffer: true, stencil: true }}>
        <Scene clearColor={Color4.FromHexString('#151e2dFF')} onPointerDown={handlePointerMissed}
          onSceneMount={(e) => { sceneRef.current = e.scene; }}>

          {/* Camera */}
          <arcRotateCamera
            name="cam" alpha={-Math.PI / 3} beta={Math.PI / 3.5} radius={22}
            target={new Vector3(0, 0, 0)}
            lowerRadiusLimit={6} upperRadiusLimit={40}
            lowerBetaLimit={0.3} upperBetaLimit={Math.PI / 2.05}
          />

          {/* Lights */}
          <hemisphericLight name="amb" intensity={ledsOn ? 0.6 : 0.3} direction={Vector3.Up()} />
          
          <directionalLight
            name="sun"
            direction={new Vector3(-1, -1.5, 0.8)}
            position={new Vector3(12, 20, -12)}
            intensity={fixtures?.window ? 1.8 : 0.9}
          >
            {renderQuality === 'high' && (
              <shadowGenerator mapSize={2048} useBlurExponentialShadowMap blurKernel={32} />
            )}
          </directionalLight>

          {ledsOn && (
            <pointLight name="led" position={new Vector3(0, 4, 0)} intensity={0.5}
              diffuse={Color3.FromHexString('#fff8e7')} />
          )}

          {/* Interaction */}
          <SceneInteraction />

          {/* Scene content */}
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
