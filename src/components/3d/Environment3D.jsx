import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, ContactShadows } from '@react-three/drei';
import FurnitureModule from './FurnitureModule';
import { useEnvironment3D } from '../../context/Environment3DContext';

function Room() {
  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.5, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>
      
      {/* Back Wall */}
      <mesh position={[0, 1.5, -5]} receiveShadow>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial color="#fafafa" />
      </mesh>

      {/* Grid for reference */}
      <Grid 
        args={[20, 20]}
        position={[0, -3.49, 0]}
        cellColor="#e0e0e0"
        sectionColor="#d0d0d0"
        fadeDistance={10}
      />
    </group>
  );
}

export default function Environment3D() {
  const { modules, setSelectedPieceId, setSelectedModuleId } = useEnvironment3D();

  const handleCanvasClick = (e) => {
    // If we click on the canvas (background), deselect everything
    if (e.target === e.currentTarget) return; // This depends on how fiber bubbles events
  };

  const handlePointerMissed = () => {
    setSelectedPieceId(null);
    setSelectedModuleId(null);
  };

  return (
    <div className="w-full h-full bg-gray-50">
      <Canvas 
        shadows 
        camera={{ position: [5, 2, 8], fov: 45 }}
        onPointerMissed={handlePointerMissed}
      >
        <Suspense fallback={null}>
          <color attach="background" args={['#f8f9fa']} />
          <ambientLight intensity={0.5} />
          <directionalLight 
            position={[5, 10, 5]} 
            intensity={1} 
            castShadow 
            shadow-mapSize={[1024, 1024]}
          />
          <Environment preset="city" opacity={0.2} />
          
          <Room />
          
          {modules.map(mod => (
            <FurnitureModule key={mod.id} module={mod} />
          ))}

          <ContactShadows 
            position={[0, -3.4, 0]} 
            opacity={0.4} 
            scale={10} 
            blur={2} 
            far={4} 
          />
          <OrbitControls 
            makeDefault 
            minDistance={2} 
            maxDistance={20}
            maxPolarAngle={Math.PI / 2} // don't go below ground
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
