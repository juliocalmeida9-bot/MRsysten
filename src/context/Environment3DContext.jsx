import React, { createContext, useContext, useState } from 'react';

// Modos: 'NORMAL' | 'EXPLODED' | 'TECHNICAL'
export const MODES = {
  NORMAL: 'NORMAL',
  EXPLODED: 'EXPLODED',
  TECHNICAL: 'TECHNICAL'
};

const Environment3DContext = createContext();

export const Environment3DProvider = ({ children }) => {
  const [currentMode, setCurrentMode] = useState(MODES.NORMAL);
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [selectedPieceId, setSelectedPieceId] = useState(null);
  const [showQRInfo, setShowQRInfo] = useState(false);
  
  // Advanced Functional States
  const [allOpen, setAllOpen] = useState(false);
  const [hideDoors, setHideDoors] = useState(false);
  const [hideShell, setHideShell] = useState(false);
  const [ledsOn, setLedsOn] = useState(true);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  // Interior Design States (SketchUp Style)
  const [roomConfig, setRoomConfig] = useState({
    floor: 'wood-light', 
    wallColor: '#2c3e50',
    wallTexture: 'smooth',
    ceilingColor: '#ffffff',
    ambientLight: 0.7
  });
  const [renderQuality, setRenderQuality] = useState('low'); // 'low' | 'high'
  const [isRendering, setIsRendering] = useState(false);

  const [activeTab, setActiveTab] = useState('structure');
  const [toolMode, setToolMode]   = useState('select'); // select | move | rotate | scale

  const [fixtures, setFixtures] = useState({
    bed:       true,
    headboard: true,
    sofa:      false,
    lamp:      true,
    window:    true,
    door:      true,
    clothes:   false,
    rug:       false,
    plant:     false,
    table:     false,
  });

  const toggleFixture = (key) => {
    setFixtures(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const updateRoomConfig = (key, value) => {
    setRoomConfig(prev => ({ ...prev, [key]: value }));
  };

  // Mock data for MVP
  const [modules, setModules] = useState([
    {
      id: 'mod-1',
      name: 'Armário Aéreo',
      position: [0, 1, 0],
      pieces: [
        { id: 'p-1', name: 'Lateral Esquerda', size: '700x300x15', material: 'MDF Branco', color: '#ffffff', geometry: [0.15, 7, 3], pos: [-2, 0, 0] },
        { id: 'p-2', name: 'Lateral Direita', size: '700x300x15', material: 'MDF Branco', color: '#ffffff', geometry: [0.15, 7, 3], pos: [2, 0, 0] },
        { id: 'p-3', name: 'Base', size: '370x300x15', material: 'MDF Branco', color: '#ffffff', geometry: [3.85, 0.15, 3], pos: [0, -3.425, 0] },
        { id: 'p-4', name: 'Teto', size: '370x300x15', material: 'MDF Branco', color: '#ffffff', geometry: [3.85, 0.15, 3], pos: [0, 3.425, 0] },
        { id: 'p-5', name: 'Fundo', size: '670x370x6', material: 'MDF Branco', color: '#ffffff', geometry: [4.15, 7, 0.06], pos: [0, 0, -1.45] },
        { id: 'p-6', name: 'Porta', size: '690x390x15', material: 'MDF Amadeirado', color: '#d2b48c', geometry: [4.15, 6.9, 0.15], pos: [0, 0, 1.55], interactive: 'hinged_door', slide_axis: 'y', slide_amount: 1.5 }
      ]
    }
  ]);

  const value = {
    currentMode,
    setCurrentMode,
    selectedModuleId,
    setSelectedModuleId,
    selectedPieceId,
    setSelectedPieceId,
    showQRInfo,
    setShowQRInfo,
    modules,
    setModules,
    allOpen,
    setAllOpen,
    hideDoors,
    setHideDoors,
    hideShell,
    setHideShell,
    ledsOn,
    setLedsOn,
    showAIAssistant,
    setShowAIAssistant,
    roomConfig,
    updateRoomConfig,
    activeTab,
    setActiveTab,
    toolMode,
    setToolMode,
    fixtures,
    toggleFixture,
    addModule: (mod) => setModules(prev => [...prev, { ...mod, id: mod.id || Date.now().toString() }]),
    resetModules: () => setModules([]),
    renderQuality,
    setRenderQuality,
    isRendering,
    setIsRendering
  };

  return (
    <Environment3DContext.Provider value={value}>
      {children}
    </Environment3DContext.Provider>
  );
};

const DEFAULT_FIXTURES = {
  bed: false, headboard: false, sofa: false, lamp: false,
  window: false, door: false, clothes: false,
  rug: false, plant: false, table: false,
};

export const useEnvironment3D = () => {
  const context = useContext(Environment3DContext);
  if (!context) {
    console.warn("useEnvironment3D: Contexto não encontrado. Envolva o componente em <Environment3DProvider>.");
    return { 
      modules: [], 
      roomConfig: { floor: 'wood-light', wallColor: '#e8e8e8' }, 
      fixtures: DEFAULT_FIXTURES,
      toggleFixture: () => {},
      updateRoomConfig: () => {},
      ledsOn: true, setLedsOn: () => {},
      allOpen: false, setAllOpen: () => {},
      hideDoors: false, setHideDoors: () => {},
      hideShell: false, setHideShell: () => {},
      showAIAssistant: false, setShowAIAssistant: () => {},
      selectedModuleId: null, setSelectedModuleId: () => {},
      selectedPieceId: null, setSelectedPieceId: () => {},
      currentMode: 'NORMAL', setCurrentMode: () => {},
      activeTab: 'structure', setActiveTab: () => {},
      addModule: () => {},
      resetModules: () => {},
      renderQuality: 'low', setRenderQuality: () => {},
      isRendering: false, setIsRendering: () => {},
    };
  }
  return context;
};
