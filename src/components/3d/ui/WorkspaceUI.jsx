import React from 'react';
import { useUser, ROLES } from '../../../context/UserContext';
import { useEnvironment3D, MODES } from '../../../context/Environment3DContext';
import { 
  Box, 
  Layers, 
  Wrench, 
  Eye, 
  QrCode, 
  List, 
  Settings, 
  CheckCircle,
  Play
} from 'lucide-react';

export default function WorkspaceUI() {
  const { user } = useUser();
  const { currentMode, setCurrentMode, selectedPieceId } = useEnvironment3D();

  // Toolbar Component for different modes
  const ModeToggle = () => (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white rounded-full shadow-lg flex p-1 border border-gray-200">
      <button 
        onClick={() => setCurrentMode(MODES.NORMAL)}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${currentMode === MODES.NORMAL ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
      >
        <Eye size={16} /> Normal
      </button>
      <button 
        onClick={() => setCurrentMode(MODES.EXPLODED)}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${currentMode === MODES.EXPLODED ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
      >
        <Layers size={16} /> Explodido
      </button>
      <button 
        onClick={() => setCurrentMode(MODES.TECHNICAL)}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${currentMode === MODES.TECHNICAL ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
      >
        <Wrench size={16} /> Técnico
      </button>
    </div>
  );

  // Vendedor Panel
  const VendedorPanel = () => (
    <div className="absolute left-4 top-24 w-64 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 p-4">
      <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Box size={18}/> Módulos (Vendedor)</h3>
      <div className="space-y-2">
        <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors">
          Adicionar Armário Base
        </button>
        <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors">
          Adicionar Gaveteiro
        </button>
      </div>
      <button className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 rounded-lg shadow-md hover:shadow-lg transition-transform hover:-translate-y-0.5 flex items-center justify-center gap-2">
        <CheckCircle size={18} />
        Gerar Projeto
      </button>
    </div>
  );

  // Marceneiro Panel
  const ProducaoPanel = () => (
    <div className="absolute right-4 top-24 w-64 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 p-4">
      <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Settings size={18}/> Produção</h3>
      <p className="text-sm text-gray-600 mb-4">Selecione uma peça para ver os detalhes técnicos de corte e fitagem.</p>
      <button className="w-full bg-gray-800 text-white p-2 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-700 transition">
        <List size={16} /> Plano de Corte
      </button>
      <button className="w-full mt-2 border border-gray-800 text-gray-800 p-2 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100 transition">
        <QrCode size={16} /> Imprimir Etiquetas
      </button>
    </div>
  );

  // Montador Panel (Mobile Focused)
  const MontadorPanel = () => (
    <div className="absolute bottom-4 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-96 bg-white rounded-2xl shadow-2xl p-4 flex flex-col gap-4 border border-gray-200">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-bold text-gray-800">Modo Montagem</h3>
          <p className="text-xs text-gray-500">Peça selecionada: {selectedPieceId || 'Nenhuma'}</p>
        </div>
        <button 
          className="bg-blue-600 text-white p-3 rounded-full shadow-lg"
          onClick={() => alert("Simulando leitura de QR Code da Peça...")}
        >
          <QrCode size={24} />
        </button>
      </div>
      <div className="flex gap-2">
         <button 
          onClick={() => setCurrentMode(currentMode === MODES.EXPLODED ? MODES.NORMAL : MODES.EXPLODED)}
          className="flex-1 bg-gray-100 text-gray-800 font-bold py-3 rounded-xl active:bg-gray-200 transition"
        >
          {currentMode === MODES.EXPLODED ? 'Juntar Peças' : 'Explodir Móvel'}
        </button>
        <button className="flex-1 bg-green-500 text-white font-bold py-3 rounded-xl flex justify-center items-center gap-2 active:bg-green-600 transition">
          <Play size={18} fill="currentColor" /> Passo a Passo
        </button>
      </div>
    </div>
  );

  return (
    <div className="absolute inset-0 pointer-events-none w-full h-full overflow-hidden">
      {/* Everyone can toggle modes, or limit by role if needed */}
      <div className="pointer-events-auto">
        {(user.role === ROLES.ADMIN || user.role === ROLES.SAAS_MASTER || user.role === ROLES.VENDEDOR) && <ModeToggle />}
        
        {(user.role === ROLES.VENDEDOR || user.role === ROLES.ADMIN) && <VendedorPanel />}
        
        {(user.role === ROLES.PRODUCAO || user.role === ROLES.ADMIN) && <ProducaoPanel />}
        
        {(user.role === ROLES.MONTADOR || user.role === ROLES.ADMIN) && <MontadorPanel />}
      </div>
    </div>
  );
}
