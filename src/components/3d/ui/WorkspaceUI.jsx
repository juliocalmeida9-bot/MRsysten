import React, { useState } from 'react';
import { useEnvironment3D, MODES } from '../../../context/Environment3DContext';
import { 
  Box, Layers, Eye, List, Settings, Play, Sun, Layout, Maximize2, Package, 
  Activity, Sparkles, EyeOff, ChevronRight, MousePointer2, Camera,
  CheckCircle2, Wand2, Loader2, AlertCircle, Trash2
} from 'lucide-react';

export default function WorkspaceUI({ standalone = false, currentPanel = null }) {
  const { 
    currentMode, setSelectedModuleId, selectedModuleId,
    allOpen, setAllOpen, hideDoors, setHideDoors,
    hideShell, setHideShell, ledsOn, setLedsOn,
    modules, roomConfig, updateRoomConfig,
    fixtures, toggleFixture, addModule, resetModules
  } = useEnvironment3D();

  const [aiPrompt, setAiPrompt]     = useState('');
  const [aiLoading, setAiLoading]   = useState(false);
  const [aiResult, setAiResult]     = useState('');
  const [aiError, setAiError]       = useState('');

  const effectiveTab    = standalone ? currentPanel : 'library';
  const selectedModule  = modules.find(m => m.id === selectedModuleId);

  /* ── Search and Parse AI Command ── */
  const processAIResponse = (text) => {
    try {
      // 1. Try to find content inside ```json ... ``` or just { ... }
      let jsonPart = null;
      const mdMatch = text.match(/```json\s+([\s\S]*?)\s+```/) || text.match(/```\s+([\s\S]*?)\s+```/);
      
      if (mdMatch) {
        jsonPart = mdMatch[1];
      } else {
        const simpleMatch = text.match(/(\{[\s\S]*\})/);
        if (simpleMatch) jsonPart = simpleMatch[1];
      }

      if (jsonPart) {
        const data = JSON.parse(jsonPart);
        // If it's a module directly or wrapped in 'module'
        const moduleToCreate = data.module || (data.pieces ? data : null);
        
        if (moduleToCreate) {
          console.log("IA solicitou criação de módulo:", moduleToCreate.name);
          addModule({
            ...moduleToCreate,
            position: moduleToCreate.position || [0, -3.5, 0] // Ensure it's on the floor
          });
          // Remove the JSON from the text displayed to the user
          return text.replace(/```[\s\S]*?```/, '').replace(/\{[\s\S]*\}/, '').trim();
        }
      }
    } catch(e) { 
      console.warn("Erro ao processar comando da IA:", e); 
    }
    return text;
  };

  /* ── Call IA backend ── */
  const handleGenerateAI = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiError('');
    setAiResult('');

    const SYSTEM_PROMPT = `
      Você é o arquiteto chefe do sistema de marcenaria MRsysten.
      Sua missão é projetar móveis técnicos em 3D.
      
      QUANDO O USUÁRIO PEDIR UM MÓVEL:
      Você deve descrever o design e OBRIGATORIAMENTE incluir um bloco de código JSON assim:
      
      \`\`\`json
      {
        "name": "Nome do Móvel",
        "position": [0, -3.5, 0],
        "pieces": [
          { "name": "Lateral", "pos": [0, 0, 0], "geometry": [0.018, 0.7, 0.5] }
        ]
      }
      \`\`\`
      
      IMPORTANTE:
      - O chão está em Y = -3.5.
      - Use metros (0.018 = 18mm).
      - SEMPRE coloque as peças no array 'pieces'.
    `;

    try {
      const res = await fetch('/php/gemini_talk.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [
            { role: 'system', text: SYSTEM_PROMPT },
            { role: 'user', text: aiPrompt }
          ] 
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      
      const cleanText = processAIResponse(data.reply || '');
      setAiResult(cleanText || 'Módulo adicionado com sucesso!');
      setAiPrompt('');
    } catch (e) {
      setAiError(e.message);
    } finally {
      setAiLoading(false);
    }
  };

  /* ── Sub-components ── */
  const SectionLabel = ({ children, mt = true }) => (
    <label style={{ fontSize: '10px', color: '#2563eb', fontWeight: '900', letterSpacing: '1px', display: 'block', marginBottom: '14px', marginTop: mt ? '24px' : '0', textTransform: 'uppercase' }}>{children}</label>
  );

  const LibraryBtn = ({ label, sub, active, onClick }) => (
    <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 14px', borderRadius: '18px', border: `1.5px solid ${active ? '#3b82f6' : '#f1f5f9'}`, backgroundColor: active ? '#eff6ff' : '#f8fafc', width: '100%', cursor: 'pointer', transition: '0.2s', textAlign: 'left', marginBottom: '8px', boxShadow: active ? '0 4px 12px rgba(59,130,246,0.12)' : 'none' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontSize: '12px', fontWeight: '800', color: '#1e293b' }}>{label}</span>
        <span style={{ fontSize: '9px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>{sub}</span>
      </div>
      <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: `2px solid ${active ? '#2563eb' : '#e2e8f0'}`, backgroundColor: active ? '#2563eb' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {active && <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'white' }} />}
      </div>
    </button>
  );

  const ToggleRow = ({ label, active, onClick }) => (
    <button onClick={onClick} style={{ width: '100%', padding: '14px 18px', borderRadius: '16px', backgroundColor: active ? '#eff6ff' : '#f8fafc', border: `1px solid ${active ? '#bfdbfe' : '#f1f5f9'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', transition: '0.2s' }}>
      <span style={{ fontSize: '12px', fontWeight: '700', color: active ? '#1e40af' : '#64748b' }}>{label}</span>
      <div style={{ width: '38px', height: '22px', borderRadius: '20px', backgroundColor: active ? '#2563eb' : '#e2e8f0', position: 'relative', transition: '0.3s' }}>
        <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: 'white', position: 'absolute', top: '3px', left: active ? '19px' : '3px', transition: '0.3s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
      </div>
    </button>
  );

  /* ── Content renders ── */
  const renderContent = () => {
    switch (effectiveTab) {
      case 'modules':
        return (
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
               <SectionLabel mt={false}>Módulos do Projeto</SectionLabel>
               {modules.length > 0 && <button onClick={resetModules} style={{ border:'none', background:'none', color:'#ef4444', fontSize:'10px', fontWeight:'900', cursor:'pointer' }}>LIMPAR TUDO</button>}
            </div>
            {modules.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '20px', color: '#94a3b8', fontSize: '12px' }}>Nenhum módulo carregado ainda.</div>
            ) : modules.map(mod => (
              <div key={mod.id} onClick={() => setSelectedModuleId(mod.id === selectedModuleId ? null : mod.id)} style={{ padding: '14px', borderRadius: '16px', cursor: 'pointer', marginBottom: '8px', backgroundColor: selectedModuleId === mod.id ? '#eff6ff' : '#f8fafc', border: `1.5px solid ${selectedModuleId === mod.id ? '#2563eb' : '#f1f5f9'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '800', color: selectedModuleId === mod.id ? '#1e40af' : '#334155' }}>{mod.name}</div>
                  <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>MDF 18mm · {mod.pieces?.length || 0} peças</div>
                </div>
                <ChevronRight size={16} color={selectedModuleId === mod.id ? '#2563eb' : '#cbd5e1'} />
              </div>
            ))}
          </div>
        );

      case 'pieces':
        return (
          <div>
            <SectionLabel mt={false}>Lista de Corte Técnica</SectionLabel>
            {selectedModule ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                <thead><tr style={{ backgroundColor: '#f1f5f9' }}>{['Peça', 'L', 'A', 'E'].map(h => (<th key={h} style={{ padding: '8px 10px', textAlign: 'left', fontWeight: '900', color: '#64748b' }}>{h}</th>))}</tr></thead>
                <tbody>{selectedModule.pieces?.map((p, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f8fafc' }}>
                    <td style={{ padding: '10px', fontWeight: '700', color: '#334155' }}>{p.name}</td>
                    <td style={{ padding: '10px', color: '#64748b' }}>{(p.geometry?.[0]*1000).toFixed(0)}</td>
                    <td style={{ padding: '10px', color: '#64748b' }}>{(p.geometry?.[1]*1000).toFixed(0)}</td>
                    <td style={{ padding: '10px', color: '#64748b' }}>{(p.geometry?.[2]*1000).toFixed(0)}mm</td>
                  </tr>
                ))}</tbody>
              </table>
            ) : <div style={{ padding: '32px', textAlign: 'center', color:'#94a3b8', fontSize:'11px' }}>Selecione um módulo na cena para ver as peças.</div>}
          </div>
        );

      case 'ambient':
        return (
          <div>
            <SectionLabel mt={false}>Piso & Revestimento</SectionLabel>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {[{ id: 'wood-light', label: 'Carvalho' }, { id: 'marble', label: 'Mármore' }, { id: 'concrete', label: 'Cimento' }, { id: 'dark-stone', label: 'Pedra Negra' }].map(opt => (
                <button key={opt.id} onClick={() => updateRoomConfig('floor', opt.id)} style={{ padding: '12px', borderRadius: '18px', border: `1.5px solid ${roomConfig.floor === opt.id ? '#2563eb' : '#f1f5f9'}`, backgroundColor: roomConfig.floor === opt.id ? '#eff6ff' : '#f8fafc' }}>
                  <span style={{ fontSize: '10px', fontWeight: '800' }}>{opt.label}</span>
                </button>
              ))}
            </div>
            <SectionLabel>Iluminação</SectionLabel>
            <ToggleRow label="🌟 LEDs Embutidos Ativos" active={ledsOn} onClick={() => setLedsOn(!ledsOn)} />
          </div>
        );

      case 'ai':
        return (
          <div>
            <SectionLabel mt={false}>✨ Assistente de Criação IA</SectionLabel>
            <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)', padding: '20px', borderRadius: '24px', marginBottom: '16px' }}>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', lineHeight: '1.6', margin: '0 0 14px' }}>Peça para a IA criar móveis, como "Crie uma mesa de cabeceira moderna".</p>
              <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="O que vamos criar hoje?" rows={3} style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '12px', color: 'white', fontSize: '12px', outline: 'none', marginBottom:'14px' }} />
              <button onClick={handleGenerateAI} disabled={aiLoading || !aiPrompt.trim()} style={{ width: '100%', padding: '14px', borderRadius: '14px', border: 'none', background: aiLoading ? '#374151' : 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)', color: 'white', fontWeight: '900', fontSize: '11px', cursor: aiLoading ? 'default' : 'pointer' }}>
                {aiLoading ? <Loader2 size={16} className="spin" /> : <Wand2 size={16} />} GERAR COM GEMINI
              </button>
            </div>
            {aiError && <div style={{ color:'red', fontSize:'11px' }}>{aiError}</div>}
            {aiResult && <div style={{ padding: '18px', backgroundColor: '#f0fdf4', borderRadius: '18px', border: '1px solid #bbf7d0', fontSize:'12px', color:'#166534' }}>{aiResult}</div>}
          </div>
        );

      default: return null;
    }
  };

  return <div style={{ width: '100%' }}>{renderContent()}</div>;
}
