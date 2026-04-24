import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import NeonBall from '../components/NeonBall';

const AdminDashboard = () => {
  const { user, STAGES, logout, apiConfig } = useUser();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [plans, setPlans] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientsRes, projectsRes, plansRes, tenantsRes] = await Promise.all([
          fetch('/api?action=list_clients'),
          fetch('/api?action=list_projects'),
          fetch('/api?action=list_plans'),
          fetch('/api?action=list_tenants')
        ]);
        const clientsData = await clientsRes.json();
        const projectsData = await projectsRes.json();
        const plansData = await plansRes.json();
        const tenantsData = await tenantsRes.json();
        setClients(Array.isArray(clientsData) ? clientsData : []);
        setProjects(Array.isArray(projectsData) ? projectsData : []);
        setPlans(Array.isArray(plansData) ? plansData : []);
        setTenants(Array.isArray(tenantsData) ? tenantsData : []);
      } catch (err) {
        console.error('Erro ao carregar dados:', err);
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  const stats = [
    { label: 'Clientes Cadastrados', value: clients.length, icon: '👤', color: 'var(--neon-cyan)' },
    { label: 'Projetos Ativos', value: projects.length, icon: '📁', color: 'var(--neon-gold)' },
    { label: 'IA Gemini', value: apiConfig?.GEMINI_API_KEY ? 'Online' : 'Offline', icon: '🤖', color: apiConfig?.GEMINI_API_KEY ? 'var(--status-success)' : 'var(--status-error)' },
    { label: 'Estágios Ativos', value: '8 / 8', icon: '⚡', color: 'var(--status-info)' },
  ];

  const tabs = [
    { id: 'overview', label: '📊 Visão Geral' },
    { id: 'stages', label: '🏭 8 Estágios' },
    { id: 'tenants', label: '🏢 Marcenarias' },
    { id: 'plans', label: '⭐ Planos SaaS' },
    { id: 'users', label: '👥 Usuários' },
    { id: 'materials', label: '📦 Materiais' },
    { id: 'financial', label: '💰 Financeiro' },
    { id: 'ai', label: '🤖 IA Gemini' },
    { id: 'settings', label: '⚙️ Config.' },
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', minHeight: '100vh' }}>
      
      {/* === SIDEBAR === */}
      <aside className="glass-panel" style={{ 
        width: '260px', minWidth: '260px', padding: '1.5rem 1rem', 
        borderRadius: 0, borderRight: '1px solid var(--glass-border)',
        display: 'flex', flexDirection: 'column', gap: '0.5rem'
      }}>
        <div style={{ marginBottom: '1.5rem', padding: '0 0.5rem' }}>
          <h2 style={{ fontSize: '1.3rem', color: 'var(--neon-cyan)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            👑 MRsysten
          </h2>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.3rem' }}>Painel Administrativo SaaS</p>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.8rem 1rem',
                background: activeTab === tab.id ? 'rgba(0, 242, 255, 0.1)' : 'transparent',
                color: activeTab === tab.id ? 'var(--neon-cyan)' : 'var(--text-muted)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                textAlign: 'left',
                fontSize: '0.85rem',
                fontWeight: activeTab === tab.id ? 700 : 400,
                borderLeft: activeTab === tab.id ? '3px solid var(--neon-cyan)' : '3px solid transparent',
                transition: 'var(--transition-smooth)'
              }}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '0.3rem' }}>{user?.name}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--neon-gold)', marginBottom: '0.8rem' }}>
            {user?.role === 'SAAS_MASTER' ? 'Administrador SaaS' : 'Dono da Marcenaria'}
          </div>
          <button onClick={() => navigate('/projetista')} style={{ width: '100%', padding: '0.5rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', border: '1px solid var(--glass-border)', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
            Ir para Projetos
          </button>
          <button onClick={logout} style={{ width: '100%', padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--status-error)', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.75rem' }}>
            Sair do Sistema
          </button>
        </div>
      </aside>

      {/* === MAIN CONTENT === */}
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>

        {/* TAB: VISÃO GERAL */}
        {activeTab === 'overview' && (
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Visão Geral do Sistema</h1>
            <div className="dashboard-grid" style={{ marginBottom: '2rem' }}>
              {stats.map((stat, i) => (
                <div key={i} className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', borderLeft: `4px solid ${stat.color}` }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{stat.icon} {stat.label}</p>
                  <h2 style={{ fontSize: '2rem', margin: 0 }}>{stat.value}</h2>
                </div>
              ))}
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <h3 style={{ marginBottom: '1rem' }}>Últimos Projetos</h3>
              {projects.length === 0 ? (
                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Nenhum projeto cadastrado ainda.</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                    <th style={{ padding: '0.8rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Título</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Estágio</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Valor</th>
                  </tr></thead>
                  <tbody>{projects.slice(0, 10).map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.title}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.status_stage}/8</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>R$ {parseFloat(p.total_value || 0).toFixed(2)}</td>
                    </tr>
                  ))}</tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* TAB: 8 ESTÁGIOS */}
        {activeTab === 'stages' && (
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Fluxo de 8 Estágios</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>Conforme definido na documentação do projeto — do primeiro contato à entrega final.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              {STAGES.map(stage => (
                <div key={stage.id} className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', borderLeft: '4px solid var(--neon-cyan)', position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                    <div style={{ fontSize: '2rem', width: '50px', height: '50px', background: 'rgba(0, 242, 255, 0.08)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {stage.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--neon-cyan)', fontWeight: 'bold' }}>ESTÁGIO {stage.id}</div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{stage.title}</h3>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>{getStageDescription(stage.id)}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--status-success)' }}>● Operacional</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Perfis: {stage.role.length}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: MARCENARIAS (TENANTS) */}
        {activeTab === 'tenants' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div>
                <h1 style={{ fontSize: '1.5rem' }}>Gerenciar Marcenarias</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Cada marcenaria é um tenant isolado no sistema SaaS.</p>
              </div>
              <button className="primary" style={{ padding: '0.8rem 1.5rem' }}>+ Nova Marcenaria</button>
            </div>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <th style={{ padding: '0.8rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Nome</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Plano</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Status</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', color: 'var(--neon-cyan)', fontSize: '0.8rem' }}>Ações</th>
                </tr></thead>
                <tbody>
                  {tenants.map(t => (
                    <tr key={t.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                      <td style={{ padding: '0.8rem' }}>{t.name}</td>
                      <td style={{ padding: '0.8rem', color: 'var(--neon-gold)' }}>{t.plan_name || 'Básico (Padrão)'}</td>
                      <td style={{ padding: '0.8rem' }}><span style={{ background: t.status === 'active' ? 'var(--status-success)' : 'var(--status-warning)', color: '#000', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.7rem' }}>{t.status ? t.status.toUpperCase() : 'ACTIVE'}</span></td>
                      <td style={{ padding: '0.8rem' }}><button style={{ background: 'none', color: 'var(--neon-cyan)', border: 'none', fontSize: '0.8rem', cursor: 'pointer' }}>Editar</button></td>
                    </tr>
                  ))}
                  {tenants.length === 0 && (
                    <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                      <td style={{ padding: '0.8rem' }}>MRsystem Global</td>
                      <td style={{ padding: '0.8rem', color: 'var(--neon-gold)' }}>Premium (System)</td>
                      <td style={{ padding: '0.8rem' }}><span style={{ background: 'var(--status-success)', color: '#000', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.7rem' }}>ACTIVE</span></td>
                      <td style={{ padding: '0.8rem' }}><button style={{ background: 'none', color: 'var(--neon-cyan)', border: 'none', fontSize: '0.8rem' }}>Editar</button></td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: PLANOS */}
        {activeTab === 'plans' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div>
                <h1 style={{ fontSize: '1.5rem' }}>Planos de Assinatura</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Defina os limites e permissões para cada plano do seu SaaS.</p>
              </div>
              <button className="primary" style={{ padding: '0.8rem 1.5rem' }}>+ Novo Plano</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {plans.map(p => (
                <div key={p.id} className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', color: 'var(--neon-cyan)', fontWeight: 'bold' }}>
                    R$ {parseFloat(p.price).toFixed(2)}
                  </div>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--neon-gold)' }}>{p.name}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Limite de Usuários: <strong style={{ color: '#fff' }}>{p.max_users}</strong>
                  </p>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--neon-cyan)', marginBottom: '0.5rem' }}>ESTÁGIOS LIBERADOS:</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {JSON.parse(p.allowed_stages || '[]').map(stageId => (
                        <span key={stageId} style={{ background: 'rgba(0, 242, 255, 0.1)', border: '1px solid var(--neon-cyan)', color: 'var(--neon-cyan)', padding: '0.2rem 0.5rem', borderRadius: '12px', fontSize: '0.65rem' }}>
                          Estágio {stageId}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
                    Editar Limitações
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: USUÁRIOS */}
        {activeTab === 'users' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div>
                <h1 style={{ fontSize: '1.5rem' }}>Gerenciar Usuários</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Controle de acesso baseado em perfis: SaaS Master, Dono, Vendedor, Marceneiro, Financeiro.</p>
              </div>
              <button className="primary" style={{ padding: '0.8rem 1.5rem' }}>+ Novo Usuário</button>
            </div>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                {['SAAS_MASTER', 'ADMIN', 'VENDEDOR', 'PRODUCAO', 'FINANCEIRO', 'MONTADOR'].map(role => (
                  <div key={role} className="glass-card" style={{ padding: '1.2rem' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--neon-cyan)', fontWeight: 'bold', marginBottom: '0.5rem' }}>PERFIL</div>
                    <h4 style={{ margin: 0, fontSize: '1rem' }}>{role}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{getRoleDescription(role)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: MATERIAIS */}
        {activeTab === 'materials' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div>
                <h1 style={{ fontSize: '1.5rem' }}>Catálogo de Materiais</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Chapas, ferragens e acessórios cadastrados no sistema.</p>
              </div>
              <button className="primary" style={{ padding: '0.8rem 1.5rem' }}>+ Novo Material</button>
            </div>
            <div className="dashboard-grid">
              {[
                { name: 'MDF Branco TX 15mm', type: 'chapa', qty: '45 chapas', color: 'var(--accent-primary)' },
                { name: 'MDF Carvalho 18mm', type: 'chapa', qty: '22 chapas', color: 'var(--neon-gold)' },
                { name: 'Dobradiças 35mm', type: 'ferragem', qty: '350 un', color: 'var(--status-info)' },
                { name: 'Corrediça Telescópica 500mm', type: 'ferragem', qty: '80 pares', color: 'var(--status-info)' },
                { name: 'Puxador Inox 160mm', type: 'acessorio', qty: '120 un', color: 'var(--text-muted)' },
                { name: 'Fita de Borda Branca 22mm', type: 'acessorio', qty: '15 rolos', color: 'var(--text-muted)' },
              ].map((mat, i) => (
                <div key={i} className="glass-panel" style={{ padding: '1.2rem', borderRadius: 'var(--radius-md)', borderLeft: `4px solid ${mat.color}` }}>
                  <div style={{ fontSize: '0.7rem', color: mat.color, fontWeight: 'bold', textTransform: 'uppercase' }}>{mat.type}</div>
                  <h4 style={{ margin: '0.3rem 0', fontSize: '0.95rem' }}>{mat.name}</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Estoque: {mat.qty}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: FINANCEIRO */}
        {activeTab === 'financial' && (
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Controle Financeiro</h1>
            <div className="dashboard-grid" style={{ marginBottom: '2rem' }}>
              {[
                { label: 'Receita Mensal', value: 'R$ 142.500', color: 'var(--status-success)' },
                { label: 'Despesas', value: 'R$ 87.300', color: 'var(--status-error)' },
                { label: 'Lucro Líquido', value: 'R$ 55.200', color: 'var(--neon-cyan)' },
                { label: 'Pendentes', value: '3 faturas', color: 'var(--status-warning)' },
              ].map((f, i) => (
                <div key={i} className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', borderLeft: `4px solid ${f.color}` }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.label}</p>
                  <h2 style={{ margin: '0.5rem 0 0', fontSize: '1.8rem' }}>{f.value}</h2>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: IA GEMINI */}
        {activeTab === 'ai' && (
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Integração com IA Gemini</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>Módulo de inteligência artificial para otimização de corte, sugestões de projeto e análise preditiva.</p>

            <div className="dashboard-grid" style={{ marginBottom: '2rem' }}>
              <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', borderLeft: '4px solid var(--status-success)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status da API</div>
                <h3 style={{ color: apiConfig?.GEMINI_API_KEY ? 'var(--status-success)' : 'var(--status-error)', margin: '0.5rem 0' }}>
                  {apiConfig?.GEMINI_API_KEY ? '● Conectada e Operacional' : '○ Desconectada'}
                </h3>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', borderLeft: '4px solid var(--neon-cyan)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Modelo Ativo</div>
                <h3 style={{ margin: '0.5rem 0' }}>Gemini 2.5 Flash</h3>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', borderLeft: '4px solid var(--neon-gold)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Chave da API</div>
                <p style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', margin: '0.5rem 0', wordBreak: 'break-all' }}>
                  {apiConfig?.GEMINI_API_KEY ? apiConfig.GEMINI_API_KEY.substring(0, 10) + '...' : 'N/A'}
                </p>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', background: 'linear-gradient(135deg, rgba(0, 242, 255, 0.03) 0%, transparent 100%)' }}>
              <h3 style={{ marginBottom: '1rem', color: 'var(--neon-cyan)' }}>📡 Capacidades da IA no MRsysten</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { title: 'Otimização de Corte', desc: 'Reduz sobras de chapas em até 15% usando algoritmos de nesting.', stage: 'Estágio 3' },
                  { title: 'Sugestão de Módulos', desc: 'Analisa a descrição do cliente e sugere ambientes padrão.', stage: 'Estágio 2' },
                  { title: 'Orçamento Inteligente', desc: 'Calcula custos automaticamente com base no catálogo de materiais.', stage: 'Estágio 6' },
                  { title: 'Assistente de Montagem', desc: 'Gera instruções passo-a-passo para montadores em campo.', stage: 'Estágio 7' },
                ].map((cap, i) => (
                  <div key={i} className="glass-card" style={{ padding: '1rem' }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>{cap.title}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{cap.desc}</p>
                    <span style={{ fontSize: '0.65rem', color: 'var(--neon-gold)' }}>{cap.stage}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: CONFIGURAÇÕES */}
        {activeTab === 'settings' && (
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Configurações do Sistema</h1>
            <div style={{ display: 'grid', gap: '1.5rem', maxWidth: '600px' }}>
              <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>🔒 Segurança</h3>
                <div style={{ display: 'grid', gap: '0.8rem' }}>
                  <button className="glass-card" style={{ padding: '1rem', textAlign: 'left', color: '#fff', width: '100%' }}>Alterar Senha Master</button>
                  <button className="glass-card" style={{ padding: '1rem', textAlign: 'left', color: '#fff', width: '100%' }}>Gerenciar Tokens de API</button>
                  <button className="glass-card" style={{ padding: '1rem', textAlign: 'left', color: '#fff', width: '100%' }}>Logs de Auditoria</button>
                </div>
              </div>
              <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>🗄️ Banco de Dados</h3>
                <div style={{ display: 'grid', gap: '0.8rem' }}>
                  <button className="glass-card" style={{ padding: '1rem', textAlign: 'left', color: '#fff', width: '100%' }}>Executar Backup</button>
                  <button className="glass-card" style={{ padding: '1rem', textAlign: 'left', color: '#fff', width: '100%' }}>Exportar Relatórios (.CSV)</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <NeonBall context={{
        page: 'Admin Dashboard',
        active_tab: activeTab,
        total_clients: clients.length,
        total_projects: projects.length,
        api_status: apiConfig?.GEMINI_API_KEY ? 'Online' : 'Offline'
      }} />
    </div>
  );
};

// Helpers
function getStageDescription(id) {
  const descriptions = {
    1: 'Captação de leads, cadastro de requisitos e primeiro contato com o cliente.',
    2: 'Desenho do projeto em 2D/3D com módulos paramétricos e assistência da IA.',
    3: 'Geração automática de listas de peças, planos de corte e exportação para máquinas CNC.',
    4: 'Acompanhamento do chão de fábrica com controle de etapas: corte, furação e bordas.',
    5: 'Controle de estoque de chapas, ferragens e acessórios com alertas de mínimo.',
    6: 'Gestão de pagamentos, custos de produção e margens de lucro por projeto.',
    7: 'Guia interativo de montagem via tablet para montadores em campo.',
    8: 'Encerramento do projeto, métricas de desempenho e feedback do cliente.',
  };
  return descriptions[id] || '';
}

function getRoleDescription(role) {
  const map = {
    SAAS_MASTER: 'Gestão global da plataforma, tenants e assinaturas.',
    ADMIN: 'Dono da marcenaria. Acesso total dentro do seu tenant.',
    VENDEDOR: 'Foco em Vendas e Cadastro (Estágio 1).',
    PRODUCAO: 'Marceneiro. Foco em Produção e Estoque (Estágios 3-5, 7).',
    FINANCEIRO: 'Gestão de pagamentos e custos (Estágio 6 e 8).',
    MONTADOR: 'Assistente de Montagem via tablet (Estágio 7).',
  };
  return map[role] || '';
}

export default AdminDashboard;
