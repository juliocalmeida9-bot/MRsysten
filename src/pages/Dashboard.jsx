import { Link } from 'react-router-dom';
import { useUser, ROLES } from '../context/UserContext';

const STAGES = [
  { id: 1, title: 'Vendas e Cadastro', icon: '👤', description: 'Gestão de leads e requisitos iniciais.' },
  { id: 2, title: 'Modulação', icon: '📐', description: 'Desenho do projeto em 2D/3D.' },
  { id: 3, title: 'Geração Técnica', icon: '⚙️', description: 'Listas de peças e planos de corte.' },
  { id: 4, title: 'Controle de Produção', icon: '🏭', description: 'Acompanhamento do chão de fábrica.' },
  { id: 5, title: 'Gestão de Estoque', icon: '📦', description: 'Controle de chapas e ferragens.' },
  { id: 6, title: 'Financeiro', icon: '💰', description: 'Gestão de pagamentos e custos.' },
  { id: 7, title: 'Assistente de Montagem', icon: '🔧', description: 'Guia para montadores via tablet.' },
  { id: 8, title: 'Finalização', icon: '✅', description: 'Métricas e fechamento do projeto.' },
];

const Dashboard = () => {
  const { user, hasAccess, changeRole, apiConfig, loading } = useUser();

  return (
    <div className="dashboard-container animate-fade-in" style={{ padding: '2rem' }}>
      <header className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Marcenaria Rápida</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Bem-vindo, <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{user.name}</span>
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {loading ? (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Conectando Banco...</span>
          ) : (
            <span style={{ fontSize: '0.8rem', color: apiConfig?.GEMINI_API_KEY ? 'var(--status-success)' : 'var(--status-error)' }}>
              {apiConfig?.GEMINI_API_KEY ? '● DB + IA Online' : '○ Erro DB/IA'}
            </span>
          )}
          <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>|</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Trocar Perfil:</span>
          <select 
            value={user.role} 
            onChange={(e) => changeRole(e.target.value)}
            style={{ padding: '0.5rem', background: 'var(--bg-surface)', color: '#fff', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}
          >
            {Object.values(ROLES).map(role => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
        </div>
      </header>

      {user.role === ROLES.SAAS_MASTER && (
        <section className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', borderLeft: '4px solid var(--accent-gold)' }}>
          <h3 style={{ color: 'var(--accent-gold)', marginBottom: '0.5rem' }}>👑 Painel SaaS Master</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Gerenciamento global do sistema e assinaturas.</p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="glass-panel" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>Gerenciar Marcenarias</button>
            <button className="glass-panel" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>Logs da API Gemini</button>
          </div>
        </section>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {STAGES.map((stage) => {
          const locked = !hasAccess(stage.id);
          return (
            <div 
              key={stage.id} 
              className={`glass-panel ${locked ? 'locked' : 'clickable'}`}
              onClick={() => !locked && stage.id === 1 && (window.location.href = '/vendas')}
              style={{ 
                padding: '1.5rem', 
                borderRadius: 'var(--radius-lg)', 
                opacity: locked ? 0.4 : 1,
                cursor: locked ? 'not-allowed' : 'pointer',
                position: 'relative',
                transition: 'var(--transition-smooth)'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{stage.icon}</div>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{stage.title}</h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{stage.description}</p>
              
              {locked && (
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', fontSize: '0.8rem', color: 'var(--status-error)' }}>
                  🔒 Bloqueado
                </div>
              )}

              {!locked && (
                <div style={{ marginTop: '1rem', color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 'bold' }}>
                  Acessar Estágio →
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;
