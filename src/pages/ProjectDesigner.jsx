import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import NeonBall from '../components/NeonBall';
import AIRoomGenerator from '../components/AIRoomGenerator';
import { Environment3DProvider, useEnvironment3D } from '../context/Environment3DContext';
import Environment3D from '../components/3d/Environment3D';
import WorkspaceUI from '../components/3d/ui/WorkspaceUI';
import { Link } from 'react-router-dom';


const ProjectDesigner = () => {
  const { user, logout, hasAccess, STAGES } = useUser();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewClient, setShowNewClient] = useState(false);
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '' });
  const [activeStage, setActiveStage] = useState(null);

  // Filtrar apenas estágios que o usuário tem acesso
  const myStages = STAGES.filter(s => hasAccess(s.id));

  useEffect(() => {
    if (myStages.length > 0 && !activeStage) setActiveStage(myStages[0].id);
  }, [myStages]);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await fetch('/api?action=list_clients');
        const data = await response.json();
        setClients(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Erro ao buscar clientes:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, []);

  const handleSaveClient = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api?action=save_client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClient)
      });
      if (response.ok) {
        setShowNewClient(false);
        setNewClient({ name: '', email: '', phone: '' });
        // Refresh clients
        const res = await fetch('/api?action=list_clients');
        const data = await res.json();
        setClients(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
    }
  };

  const activeStageData = STAGES.find(s => s.id === activeStage);

  return (
    <Environment3DProvider>
      <div className="animate-fade-in" style={{ display: 'flex', minHeight: '100vh' }}>
        
        {/* === SIDEBAR DE ESTÁGIOS === */}
        <aside className="glass-panel" style={{ 
        width: '240px', minWidth: '240px', padding: '1.5rem 1rem', 
        borderRadius: 0, borderRight: '1px solid var(--glass-border)',
        display: 'flex', flexDirection: 'column'
      }}>
        <div style={{ marginBottom: '1.5rem', padding: '0 0.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            📐 MRsysten
          </h2>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.3rem' }}>Central de Projetos</p>
        </div>

        <div style={{ fontSize: '0.7rem', color: 'var(--neon-cyan)', fontWeight: 'bold', padding: '0 0.5rem', marginBottom: '0.5rem' }}>
          SEUS ESTÁGIOS
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {myStages.map(stage => (
            <button
              key={stage.id}
              onClick={() => setActiveStage(stage.id)}
              style={{
                padding: '0.8rem 1rem',
                background: activeStage === stage.id ? 'rgba(212, 163, 115, 0.1)' : 'transparent',
                color: activeStage === stage.id ? 'var(--accent-primary)' : 'var(--text-muted)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                textAlign: 'left',
                fontSize: '0.85rem',
                fontWeight: activeStage === stage.id ? 700 : 400,
                borderLeft: activeStage === stage.id ? '3px solid var(--accent-primary)' : '3px solid transparent',
                display: 'flex', alignItems: 'center', gap: '0.8rem',
                transition: 'var(--transition-smooth)'
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>{stage.icon}</span>
              <span>{stage.title}</span>
            </button>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '0.3rem' }}>{user?.name}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--status-success)', marginBottom: '0.8rem' }}>{user?.role}</div>
          <button onClick={logout} style={{ width: '100%', padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--status-error)', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.75rem' }}>
            Sair
          </button>
        </div>
      </aside>

      {/* === MAIN CONTENT === */}
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        
        {activeStageData && (
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>{activeStageData.icon}</span> {activeStageData.title}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Estágio {activeStageData.id} de 8</p>
          </div>
        )}

        {/* ESTÁGIO 1: VENDAS E CRM */}
        {activeStage === 1 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3>Clientes e Leads</h3>
              <button className="primary" onClick={() => setShowNewClient(true)} style={{ padding: '0.7rem 1.2rem' }}>+ Novo Cliente</button>
            </div>
            
            <div className="glass-panel" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Nome</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>E-mail</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Telefone</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Ações</th>
                </tr></thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-dim)' }}>Carregando...</td></tr>
                  ) : clients.length === 0 ? (
                    <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-dim)' }}>Nenhum lead cadastrado.</td></tr>
                  ) : clients.map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                      <td style={{ padding: '0.8rem' }}>{c.name}</td>
                      <td style={{ padding: '0.8rem', color: 'var(--text-muted)' }}>{c.email}</td>
                      <td style={{ padding: '0.8rem', color: 'var(--text-muted)' }}>{c.phone}</td>
                      <td style={{ padding: '0.8rem' }}>
                        <span style={{ background: c.status === 'active' ? 'var(--status-success)' : 'var(--status-warning)', color: '#000', padding: '0.15rem 0.5rem', borderRadius: '20px', fontSize: '0.7rem' }}>
                          {(c.status || 'lead').toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '0.8rem' }}>
                        <Link 
                          to={`/modulation/${c.id}`} 
                          target="_blank" 
                          style={{ 
                            display: 'inline-block',
                            background: 'none', 
                            color: 'var(--neon-cyan)', 
                            border: '1px solid rgba(0,242,255,0.3)', 
                            padding: '0.3rem 0.6rem', 
                            fontSize: '0.7rem', 
                            textDecoration: 'none',
                            borderRadius: '4px',
                            transition: '0.2s',
                            cursor: 'pointer' 
                          }}
                          onMouseOver={(e) => e.target.style.background = 'rgba(0,242,255,0.1)'}
                          onMouseOut={(e) => e.target.style.background = 'none'}
                        >
                          Iniciar Projeto
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ESTÁGIO 2: MODULAÇÃO */}
        {activeStage === 2 && (
          <div style={{ position: 'relative', height: '100%', width: '100%', overflow: 'hidden', borderRadius: 'var(--radius-lg)', border: '1px solid var(--glass-border)' }}>
             {/* 3D VIEWPORT */}
             <Environment3D />
             
             {/* HUD OVERLAY */}
             <WorkspaceUI />

             {/* FLOATING AI ASSISTANT SIDEBAR */}
             <AIRoomGeneratorConnected tenantId={user?.tenant_id || 1} />
          </div>
        )}

        {/* ESTÁGIO 3: GERAÇÃO TÉCNICA */}
        {activeStage === 3 && (
          <div>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <h3 style={{ marginBottom: '1rem' }}>Geração Técnica Automatizada</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Listas de peças, planos de corte otimizados e exportação para máquinas CNC.</p>
              <div style={{ display: 'grid', gap: '0.8rem' }}>
                <button className="glass-card" style={{ padding: '1rem', textAlign: 'left', color: '#fff', fontSize: '0.85rem' }}>📄 Exportar Listas de Peças (.PDF)</button>
                <button className="glass-card" style={{ padding: '1rem', textAlign: 'left', color: '#fff', fontSize: '0.85rem' }}>🔧 Enviar para Seccionadora (.DXF)</button>
                <button className="glass-card" style={{ padding: '1rem', textAlign: 'left', color: '#fff', fontSize: '0.85rem' }}>🏷️ Gerar Etiquetas com QR Code</button>
                <button className="glass-card" style={{ padding: '1rem', textAlign: 'left', color: '#fff', fontSize: '0.85rem' }}>📊 Plano de Corte Otimizado (IA)</button>
              </div>
            </div>
          </div>
        )}

        {/* ESTÁGIO 4: PRODUÇÃO */}
        {activeStage === 4 && (
          <div>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <h3 style={{ marginBottom: '1rem' }}>Controle de Produção</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Acompanhe o status das peças no chão de fábrica.</p>
              <div className="dashboard-grid">
                {['Corte', 'Furação', 'Borda', 'Montagem Interna'].map((etapa, i) => (
                  <div key={i} className="glass-card" style={{ padding: '1.2rem', textAlign: 'center' }}>
                    <h4 style={{ fontSize: '0.9rem' }}>{etapa}</h4>
                    <p style={{ fontSize: '2rem', color: 'var(--neon-cyan)', margin: '0.5rem 0' }}>{Math.floor(Math.random() * 20)}</p>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>peças na fila</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ESTÁGIO 5: ESTOQUE */}
        {activeStage === 5 && (
          <div>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <h3 style={{ marginBottom: '1rem' }}>Gestão de Estoque</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Controle de chapas, ferragens e acessórios.</p>
              <p style={{ color: 'var(--text-dim)' }}>Interface de estoque será populada com dados reais do catálogo de materiais.</p>
            </div>
          </div>
        )}

        {/* ESTÁGIO 6: FINANCEIRO */}
        {activeStage === 6 && (
          <div>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <h3 style={{ marginBottom: '1rem' }}>Financeiro</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Gestão de custos, pagamentos e margens.</p>
              <p style={{ color: 'var(--text-dim)' }}>Integração com tabela financial_transactions do banco.</p>
            </div>
          </div>
        )}

        {/* ESTÁGIO 7: MONTAGEM */}
        {activeStage === 7 && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <h3 style={{ marginBottom: '1rem' }}>Guia de Montagem 3D</h3>
            <div style={{ position: 'relative', flex: 1, borderRadius: 'var(--radius-lg)', overflow: 'hidden', minHeight: '600px', border: '1px solid var(--glass-border)' }}>
              <Environment3D />
              <WorkspaceUI />
            </div>
          </div>
        )}

        {/* ESTÁGIO 8: FINALIZAÇÃO */}
        {activeStage === 8 && (
          <div>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <h3 style={{ marginBottom: '1rem' }}>Finalização</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Encerramento do projeto, métricas e feedback do cliente.</p>
              <p style={{ color: 'var(--text-dim)' }}>Interface de encerramento e relatórios finais.</p>
            </div>
          </div>
        )}


        {/* MODAL: NOVO CLIENTE */}
        {showNewClient && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
            <div className="glass-panel animate-fade-in" style={{ padding: '2rem', width: '420px', borderRadius: '24px', border: '1px solid rgba(0, 242, 255, 0.15)' }}>
              <h2 style={{ marginBottom: '1.5rem' }}>Cadastrar Novo Lead</h2>
              <form onSubmit={handleSaveClient}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--neon-cyan)', fontWeight: 'bold' }}>NOME COMPLETO</label>
                  <input type="text" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} required
                    style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.03)', color: '#fff', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', outline: 'none' }}
                  />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--neon-cyan)', fontWeight: 'bold' }}>E-MAIL</label>
                  <input type="email" value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})}
                    style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.03)', color: '#fff', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', outline: 'none' }}
                  />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--neon-cyan)', fontWeight: 'bold' }}>TELEFONE</label>
                  <input type="text" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})}
                    style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.03)', color: '#fff', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button type="submit" className="primary" style={{ flex: 1, padding: '0.8rem' }}>Salvar</button>
                  <button type="button" onClick={() => setShowNewClient(false)} style={{ flex: 1, padding: '0.8rem', background: 'var(--accent-industrial)', color: '#fff' }}>Cancelar</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <NeonBall context={{
        page: 'Project Designer',
        active_stage: activeStage,
        active_stage_title: activeStageData?.title || 'Unknown'
      }} />
      </div>
    </Environment3DProvider>
  );
};

export default ProjectDesigner;

/**
 * AIRoomGeneratorConnected — Wires AI output directly into the 3D scene context
 * Now integrated as a conditional floating side panel.
 */
function AIRoomGeneratorConnected({ tenantId }) {
  const { setModules, showAIAssistant, setShowAIAssistant } = useEnvironment3D();

  const handleGenerated = (sceneData) => {
    if (!sceneData || sceneData.error) {
      console.warn('IA retornou erro ou dados inválidos:', sceneData);
      return;
    }
    
    // Update the modules in the 3D context
    if (sceneData.modules) {
      setModules(sceneData.modules);
    }
    
    // Auto-close AI panel after successful generation to show the result
    setShowAIAssistant(false);
  };

  if (!showAIAssistant) return null;

  return (
    <div 
      className="animate-slide-in"
      style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        bottom: '80px',
        width: '400px',
        background: 'rgba(15, 20, 25, 0.9)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        border: '1px solid rgba(0, 242, 255, 0.2)',
        padding: '1.5rem',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
        pointerEvents: 'auto'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ color: 'var(--neon-cyan)', fontSize: '1rem', fontWeight: 800 }}>✨ ASSISTENTE DE DESIGN IA</h3>
        <button 
          onClick={() => setShowAIAssistant(false)}
          style={{ background: 'none', border: 'none', color: 'var(--text-dim)', fontSize: '1.5rem', cursor: 'pointer' }}
        >
          ×
        </button>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <AIRoomGenerator 
          tenantId={tenantId} 
          onGenerated={handleGenerated} 
        />
      </div>

      <style>{`
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
