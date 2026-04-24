import React, { useState, Suspense, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import AIRoomGenerator from '../components/AIRoomGenerator';
import BedroomScene from '../components/3d/BedroomScene';
import { demoSceneData } from '../data/demoSceneData';

const BedroomDesigner = () => {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const [sceneData, setSceneData] = useState(demoSceneData);
  const [selectedPartId, setSelectedPartId] = useState(null);
  const [showAI, setShowAI] = useState(false);
  const [ledsOn, setLedsOn] = useState(true);
  const [allOpen, setAllOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Find selected part info
  const selectedPart = useMemo(() => {
    if (!sceneData || !selectedPartId) return null;
    for (const mod of (sceneData.modules || [])) {
      const found = mod.parts?.find(p => p.id === selectedPartId);
      if (found) return { ...found, moduleName: mod.name };
    }
    return null;
  }, [sceneData, selectedPartId]);

  // Count interactive parts
  const interactiveCounts = useMemo(() => {
    if (!sceneData) return { doors: 0, drawers: 0, total: 0 };
    let doors = 0, drawers = 0;
    for (const mod of (sceneData.modules || [])) {
      for (const part of (mod.parts || [])) {
        if (part.interactive === 'sliding_door' || part.interactive === 'hinged_door') doors++;
        if (part.interactive === 'drawer') drawers++;
      }
    }
    return { doors, drawers, total: doors + drawers };
  }, [sceneData]);

  const handleGenerated = (data) => {
    setSceneData(data);
    setSelectedPartId(null);
  };

  const handleBack = () => {
    if (sceneData) {
      setSceneData(null);
    } else {
      navigate(-1);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: 'var(--bg-deep)',
      overflow: 'hidden'
    }}>
      {/* Top Bar */}
      <header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.8rem 1.5rem',
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--glass-border)',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={handleBack}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-muted)',
              padding: '0.4rem 0.8rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem'
            }}
          >
            ← {sceneData ? 'Novo Projeto' : 'Voltar'}
          </button>
          <h1 style={{
            fontSize: '1.1rem',
            background: 'linear-gradient(135deg, var(--neon-cyan), var(--accent-primary))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            🏠 Designer 3D de Ambientes
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <button
            onClick={() => setShowAI(!showAI)}
            style={{
              background: showAI ? 'rgba(0,242,255,0.15)' : 'rgba(255,255,255,0.05)',
              border: '1px solid var(--glass-border)',
              color: showAI ? 'var(--neon-cyan)' : 'var(--text-muted)',
              padding: '0.4rem 0.8rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem'
            }}
          >
            {showAI ? '✨ Esconder IA' : '✨ Gerador IA'}
          </button>

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              background: sidebarOpen ? 'rgba(0,242,255,0.15)' : 'rgba(255,255,255,0.05)',
              border: '1px solid var(--glass-border)',
              color: sidebarOpen ? 'var(--neon-cyan)' : 'var(--text-muted)',
              padding: '0.4rem 0.8rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.75rem'
            }}
          >
            ☰ Painel
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        
        {/* 3D Canvas or Upload Screen */}
        <div style={{ flex: 1, position: 'relative' }}>
          <Suspense fallback={
            <div style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--neon-cyan)',
              fontSize: '1.1rem',
              gap: '0.8rem'
            }}>
              <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⚙️</span>
              Renderizando Quarto Premium...
            </div>
          }>
            <BedroomScene
              sceneData={sceneData}
              selectedPartId={selectedPartId}
              onSelectPart={setSelectedPartId}
              ledsOn={ledsOn}
              allOpen={allOpen}
            />
          </Suspense>

          {/* AI Overlay Panel */}
          {showAI && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'rgba(15, 16, 20, 0.9)',
              backdropFilter: 'blur(20px)',
              zIndex: 20,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem',
              overflowY: 'auto'
            }}>
               <button 
                onClick={() => setShowAI(false)}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  color: '#fff',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  fontSize: '1.2rem',
                  cursor: 'pointer'
                }}
              >
                ×
              </button>
              <h2 style={{ color: 'var(--neon-cyan)', marginBottom: '1.5rem' }}>✨ Gerador de Quarto com IA</h2>
              <AIRoomGenerator
                tenantId={user?.tenant_id || 1}
                onGenerated={(data) => {
                  handleGenerated(data);
                  setShowAI(false);
                }}
              />
            </div>
          )}

          {/* Bottom Mode Bar (when scene is active) */}
          {sceneData && (
            <div style={{
              position: 'absolute',
              bottom: '1rem',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: '0.5rem',
              background: 'rgba(15, 16, 20, 0.9)',
              backdropFilter: 'blur(12px)',
              padding: '0.5rem',
              borderRadius: '999px',
              border: '1px solid var(--glass-border)',
              boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
            }}>
              <InfoPill icon="🚪" label="Portas" value={interactiveCounts.doors} />
              <InfoPill icon="🗄️" label="Gavetas" value={interactiveCounts.drawers} />
              <div style={{ width: '1px', background: 'var(--glass-border)', margin: '0 0.3rem' }} />
              <InfoPill
                icon="📦"
                label="Módulos"
                value={sceneData.modules?.length || 0}
              />
              <InfoPill
                icon="🧩"
                label="Peças"
                value={sceneData.modules?.reduce((n, m) => n + (m.parts?.length || 0), 0) || 0}
              />
            </div>
          )}

        </div>

        {/* Side Panel (when scene is active) */}
        {sceneData && sidebarOpen && (
          <aside style={{
            width: '280px',
            minWidth: '280px',
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(16px)',
            borderLeft: '1px solid var(--glass-border)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto'
          }}>
            {/* Room Info */}
            <div style={{
              padding: '1rem',
              borderBottom: '1px solid var(--glass-border)'
            }}>
              <h3 style={{
                fontSize: '0.9rem',
                color: 'var(--neon-cyan)',
                marginBottom: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}>
                🏠 {sceneData.room?.name || 'Ambiente'}
              </h3>
              {sceneData.room && (
                <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                  {sceneData.room.width}mm × {sceneData.room.depth}mm × {sceneData.room.height}mm
                </p>
              )}
            </div>

            {/* Scene Controls */}
            <div style={{
              padding: '1rem',
              borderBottom: '1px solid var(--glass-border)',
              background: 'rgba(255,255,255,0.02)'
            }}>
              <h4 style={{
                fontSize: '0.75rem',
                color: 'var(--accent-primary)',
                fontWeight: 700,
                marginBottom: '0.8rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Controles de Cena
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <SceneControlButton 
                  icon={ledsOn ? "💡" : "🌑"} 
                  label="Luzes LED" 
                  active={ledsOn} 
                  onClick={() => setLedsOn(!ledsOn)} 
                />
                <SceneControlButton 
                  icon="📂" 
                  label={allOpen ? "Fechar Tudo" : "Abrir Tudo"} 
                  active={allOpen} 
                  onClick={() => setAllOpen(!allOpen)} 
                />
              </div>
            </div>

            {/* Modules Tree */}
            <div style={{ padding: '1rem', flex: 1 }}>
              <h4 style={{
                fontSize: '0.75rem',
                color: 'var(--accent-primary)',
                fontWeight: 700,
                marginBottom: '0.8rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Módulos
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {(sceneData.modules || []).map((mod) => (
                  <ModuleTreeItem
                    key={mod.id}
                    module={mod}
                    selectedPartId={selectedPartId}
                    onSelectPart={setSelectedPartId}
                  />
                ))}
              </div>
            </div>

            {/* Selected Part Info */}
            {selectedPart && (
              <div style={{
                padding: '1rem',
                borderTop: '1px solid var(--glass-border)',
                background: 'rgba(0, 242, 255, 0.03)'
              }}>
                <h4 style={{
                  fontSize: '0.8rem',
                  color: '#00f2ff',
                  marginBottom: '0.5rem'
                }}>
                  {selectedPart.name}
                </h4>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.8 }}>
                  <div>📐 <strong>Medidas:</strong> {selectedPart.geometry.join(' × ')} mm</div>
                  <div>🪵 <strong>Material:</strong> {selectedPart.material_name || selectedPart.material_type}</div>
                  <div>🎨 <strong>Cor:</strong>
                    <span style={{
                      display: 'inline-block',
                      width: '12px',
                      height: '12px',
                      backgroundColor: selectedPart.color,
                      borderRadius: '3px',
                      marginLeft: '6px',
                      verticalAlign: 'middle',
                      border: '1px solid rgba(255,255,255,0.2)'
                    }} />
                    {' '}{selectedPart.color}
                  </div>
                  <div>📦 <strong>Módulo:</strong> {selectedPart.moduleName}</div>
                  {selectedPart.interactive && selectedPart.interactive !== 'none' && (
                    <div style={{ color: '#ffb703' }}>
                      🖱️ <strong>Interativo:</strong> {selectedPart.interactive}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Actions */}
            <div style={{
              padding: '1rem',
              borderTop: '1px solid var(--glass-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <button
                onClick={() => setSceneData(null)}
                style={{
                  width: '100%',
                  padding: '0.7rem',
                  background: 'linear-gradient(135deg, var(--neon-cyan), #00a2ff)',
                  color: '#000',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 4px 15px rgba(0, 242, 255, 0.3)'
                }}
              >
                ✨ Gerar Novo Ambiente
              </button>
            </div>
          </aside>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

/* Helper: Module Tree Item */
function ModuleTreeItem({ module, selectedPartId, onSelectPart }) {
  const [expanded, setExpanded] = useState(true);
  const interactiveParts = (module.parts || []).filter(
    p => p.interactive && p.interactive !== 'none'
  );

  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--glass-border)',
      overflow: 'hidden'
    }}>
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          width: '100%',
          textAlign: 'left',
          padding: '0.7rem 0.8rem',
          background: 'none',
          color: '#fff',
          border: 'none',
          fontSize: '0.8rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}
      >
        <span style={{
          transition: 'transform 0.2s',
          transform: expanded ? 'rotate(90deg)' : 'rotate(0)',
          display: 'inline-block',
          fontSize: '0.65rem'
        }}>▶</span>
        <span>📦 {module.name}</span>
        <span style={{
          marginLeft: 'auto',
          fontSize: '0.65rem',
          color: 'var(--text-dim)',
          background: 'rgba(255,255,255,0.05)',
          padding: '1px 6px',
          borderRadius: '10px'
        }}>
          {module.parts?.length || 0}
        </span>
      </button>

      {expanded && (
        <div style={{
          padding: '0 0.5rem 0.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px'
        }}>
          {(module.parts || []).map(part => {
            const isSelected = selectedPartId === part.id;
            const isInteractive = part.interactive && part.interactive !== 'none';
            
            return (
              <button
                key={part.id}
                onClick={() => onSelectPart(part.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.4rem 0.6rem',
                  background: isSelected ? 'rgba(0, 242, 255, 0.1)' : 'transparent',
                  color: isSelected ? '#00f2ff' : 'var(--text-muted)',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '0.7rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  borderLeft: isSelected ? '2px solid var(--neon-cyan)' : '2px solid transparent'
                }}
              >
                <span style={{ fontSize: '0.65rem' }}>
                  {isInteractive ? (part.interactive === 'drawer' ? '🗄️' : '🚪') : '▪️'}
                </span>
                <span style={{
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {part.name}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* Helper: Info Pill for bottom bar */
function InfoPill({ icon, label, value }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.3rem',
      padding: '0.3rem 0.7rem',
      fontSize: '0.7rem',
      color: 'var(--text-muted)'
    }}>
      <span>{icon}</span>
      <span style={{ color: '#fff', fontWeight: 700 }}>{value}</span>
      <span>{label}</span>
    </div>
  );
}

/* Helper: Scene Control Button */
function SceneControlButton({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        padding: '0.6rem 0.8rem',
        background: active ? 'rgba(0, 242, 255, 0.1)' : 'rgba(255, 255, 255, 0.03)',
        border: active ? '1px solid rgba(0, 242, 255, 0.4)' : '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: '8px',
        color: active ? '#00f2ff' : 'var(--text-muted)',
        fontSize: '0.75rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s',
        textAlign: 'left',
        width: '100%'
      }}
    >
      <span style={{ fontSize: '1rem' }}>{icon}</span>
      <span style={{ flex: 1 }}>{label}</span>
      <div style={{
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        background: active ? '#00f2ff' : 'transparent',
        boxShadow: active ? '0 0 10px #00f2ff' : 'none'
      }} />
    </button>
  );
}

export default BedroomDesigner;
