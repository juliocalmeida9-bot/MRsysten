import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Undo, Redo, Play, Layout, Package,
  MousePointer2, Move, Rotate3d, Maximize2, Camera,
  Eye, Layers, ChevronDown, Activity, Settings
} from 'lucide-react';
import { Environment3DProvider, useEnvironment3D } from '../context/Environment3DContext';
import Environment3D from '../components/3d/Environment3D';
import WorkspaceUI from '../components/3d/ui/WorkspaceUI';

const PANEL_LABELS = {
  modules: '📦 Módulos',
  pieces:  '📋 Lista de Corte',
  ambient: '🎨 Ambiente',
  library: '🛋 Decoração',
  ai:      '✨ Render IA',
  config:  '⚙️ Configurações',
};

const HEADER_H  = 64;   // px
const DOCK_W    = 84;   // px
const PANEL_W   = 380;  // px

/* ─── Main Component ────────────────────────────────────────────────── */
const ModulationWorkspace = () => {
  const { projectId } = useParams();
  const [projectTitle]   = useState('Ambiente 1');
  const [panel, setPanel] = useState('library');
  
  // Context hooks
  const { toolMode, setToolMode } = useEnvironment3D();

  const togglePanel = (key) => setPanel(p => p === key ? null : key);
  const panelOpen = !!panel;
  const sceneLeft = DOCK_W + (panelOpen ? PANEL_W : 0);

  return (
    <>
      <style>{`
        html, body { margin:0; padding:0; overflow:hidden; width:100vw; height:100vh; }
        *, *::before, *::after { box-sizing:border-box; }
        .ws-scroll::-webkit-scrollbar { width:5px; }
        .ws-scroll::-webkit-scrollbar-thumb { background:rgba(0,0,0,0.1); border-radius:10px; }
        @keyframes panel-in { from { opacity:0; transform:translateX(-12px); } to { opacity:1; transform:translateX(0); } }
        .panel-in { animation: panel-in .22s ease-out; }
        .dock-btn:hover > .dock-icon { background:#f1f5f9; color:#475569; }
        .toplink { background:none; border:none; font-size:11px; font-weight:900; letter-spacing:.5px; color:#64748b; cursor:pointer; }
        .toplink:hover { color:#2563eb; }
      `}</style>

      {/* 1. HEADER */}
      <header style={{
        position:'absolute', top:0, left:0, right:0, height: HEADER_H, background:'#fff',
        borderBottom:'1px solid #e2e8f0', display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'0 24px', zIndex: 9000, boxShadow:'0 2px 12px rgba(0,0,0,0.06)',
      }}>
        <div style={{display:'flex', alignItems:'center', gap:24}}>
          <div style={{display:'flex', alignItems:'center', gap:12}}>
            <div style={{width:38, height:38, background:'#2563eb', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:900, fontSize:14 }}>MR</div>
            <div>
              <div style={{fontWeight:800, fontSize:14, color:'#0f172a'}}>{projectTitle}</div>
              <div style={{fontSize:10, color:'#94a3b8', fontWeight:900, letterSpacing:'.8px'}}>ID: #{projectId || '001'}</div>
            </div>
          </div>
          <div style={{width:1, height:24, background:'#e2e8f0'}} />
          <div style={{display:'flex', gap:4}}>
            <NavBtn><Undo size={19}/></NavBtn>
            <NavBtn><Redo size={19}/></NavBtn>
          </div>
        </div>
        <div style={{display:'flex', alignItems:'center', gap:24}}>
          <button className="toplink">LISTA DE PEÇAS</button>
          <button style={{ background:'#2563eb', color:'#fff', padding:'12px 28px', borderRadius:14, fontSize:11, fontWeight:900, border:'none', cursor:'pointer' }}>
            <Play size={14} fill="currentColor" style={{marginRight:8}}/> Gerar Orçamento
          </button>
        </div>
      </header>

      {/* 2. DOCK */}
      <aside style={{
        position:'absolute', top: HEADER_H, left:0, bottom:0, width: DOCK_W, background:'#fff',
        borderRight:'1px solid #e2e8f0', display:'flex', flexDirection:'column', alignItems:'center', paddingTop:20, gap:8, zIndex: 8900,
      }}>
        <DockBtn icon={Layout}    label="Módulos" id="modules" panel={panel} toggle={togglePanel}/>
        <DockBtn icon={Layers}    label="Peças"   id="pieces"  panel={panel} toggle={togglePanel}/>
        <DockBtn icon={Maximize2} label="Ambiente" id="ambient" panel={panel} toggle={togglePanel}/>
        <DockBtn icon={Package}   label="Decorar" id="library" panel={panel} toggle={togglePanel}/>
        <DockBtn icon={Activity}  label="IA"      id="ai"      panel={panel} toggle={togglePanel}/>
        <DockBtn icon={Settings}  label="Config"  id="config"  panel={panel} toggle={togglePanel}/>
      </aside>

      {/* 3. SIDE PANEL */}
      {panelOpen && (
        <div key={panel} className="panel-in" style={{
          position:'absolute', top: HEADER_H, left: DOCK_W, bottom:0, width: PANEL_W, background:'#fff',
          borderRight:'1px solid #e2e8f0', display:'flex', flexDirection:'column', zIndex: 8800, boxShadow:'20px 0 40px rgba(0,0,0,0.04)',
        }}>
          <div style={{ height:64, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', borderBottom:'1px solid #f1f5f9', background:'#f8fafc' }}>
            <span style={{fontWeight:900, fontSize:13, color:'#0f172a'}}>{PANEL_LABELS[panel]}</span>
            <button onClick={() => setPanel(null)} style={{ background:'none', border:'none', fontSize:28, color:'#94a3b8', cursor:'pointer' }}>×</button>
          </div>
          <div className="ws-scroll" style={{flex:1, overflowY:'auto', padding:24}}>
            <WorkspaceUI standalone currentPanel={panel}/>
          </div>
        </div>
      )}

      {/* 4. 3D SCENE */}
      <div style={{ position:'absolute', top: HEADER_H, left: sceneLeft, right:0, bottom:0, zIndex: 1, background:'#0f172a', transition: 'left .22s ease' }}>
        <Environment3D/>
      </div>

      {/* 5. BOTTOM TOOLBAR */}
      <div style={{ position:'absolute', bottom:32, left: sceneLeft, right:0, zIndex: 500, display:'flex', justifyContent:'center', transition: 'left .22s ease', pointerEvents:'none' }}>
        <div style={{ pointerEvents:'auto', background:'rgba(255,255,255,.95)', backdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,.6)', borderRadius:28, padding:8, display:'flex', alignItems:'center', gap:6, boxShadow:'0 20px 50px rgba(0,0,0,.15)' }}>
          <ToolBtn icon={MousePointer2} active={toolMode === 'select'} onClick={() => setToolMode('select')} />
          <Sep/>
          <ToolBtn icon={Move} active={toolMode === 'move'} onClick={() => setToolMode('move')} />
          <ToolBtn icon={Rotate3d} active={toolMode === 'rotate'} onClick={() => setToolMode('rotate')} />
          <ToolBtn icon={Maximize2} active={toolMode === 'scale'} onClick={() => setToolMode('scale')} />
          <Sep/>
          <ToolBtn icon={Camera} />
          <ToolBtn icon={Eye} />
        </div>
      </div>
    </>
  );
};

/* ─── Sub-components ─── */
const NavBtn = ({children}) => (
  <button style={{ padding:9, border:'none', background:'transparent', color:'#64748b', borderRadius:10, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'.2s' }}>{children}</button>
);

const DockBtn = ({icon:Icon, label, id, panel, toggle}) => {
  const active = panel === id;
  return (
    <button className="dock-btn" onClick={() => toggle(id)} style={{ width:64, height:70, border:'none', background:'transparent', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:6, cursor:'pointer', position:'relative' }}>
      {active && <div style={{ position:'absolute', left:0, width:3, height:32, background:'#2563eb', borderRadius:'0 4px 4px 0' }}/>}
      <div className="dock-icon" style={{ padding:10, borderRadius:14, transition:'.25s', background: active ? '#2563eb' : 'transparent', color: active ? '#fff' : '#94a3b8' }}>
        <Icon size={21} strokeWidth={active ? 2.5 : 2}/>
      </div>
      <span style={{ fontSize:9, fontWeight:900, textTransform:'uppercase', color: active ? '#2563eb' : '#cbd5e1' }}>{label}</span>
    </button>
  );
};

const Sep = () => <div style={{width:1, height:20, background:'#e2e8f0', margin:'0 6px'}}/>;

const ToolBtn = ({icon:Icon, active, onClick}) => (
  <button 
    onClick={onClick}
    style={{
      padding:11, borderRadius:17, border:'none',
      background: active ? '#2563eb' : 'transparent',
      color: active ? '#fff' : '#64748b',
      display:'flex', alignItems:'center', justifyContent:'center',
      cursor:'pointer', transition:'.2s',
      boxShadow: active ? '0 10px 20px rgba(37,99,235,.3)' : 'none',
    }}>
    <Icon size={19}/>
  </button>
);

export default ModulationWorkspace;
