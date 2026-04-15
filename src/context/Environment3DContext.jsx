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
        { id: 'p-6', name: 'Porta', size: '690x390x15', material: 'MDF Amadeirado', color: '#d2b48c', geometry: [4.15, 6.9, 0.15], pos: [0, 0, 1.55] }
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
    setModules
  };

  return (
    <Environment3DContext.Provider value={value}>
      {children}
    </Environment3DContext.Provider>
  );
};

export const useEnvironment3D = () => {
  const context = useContext(Environment3DContext);
  if (context === undefined) {
    throw new Error('useEnvironment3D must be used within an Environment3DProvider');
  }
  return context;
};
