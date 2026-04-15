import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';

const SalesModule = () => {
  const { user } = useUser();
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // New Client State
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '' });
  // New Project State
  const [newProject, setNewProject] = useState({ title: '' });

  const fetchClients = async () => {
    try {
      const response = await fetch('/api?action=list_clients');
      const data = await response.json();
      setClients(data);
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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
        setShowForm(false);
        setNewClient({ name: '', email: '', phone: '' });
        fetchClients();
      }
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
    }
  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api?action=create_project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newProject, client_id: selectedClient.id })
      });
      if (response.ok) {
        setShowProjectForm(false);
        setNewProject({ title: '' });
        alert('Projeto iniciado com sucesso!');
      }
    } catch (error) {
      console.error('Erro ao criar projeto:', error);
    }
  };

  return (
    <div className="sales-module animate-fade-in" style={{ padding: '2rem' }}>
      <header className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <button onClick={() => window.history.back()} style={{ background: 'none', color: 'var(--accent-primary)', border: 'none', marginBottom: '0.5rem', cursor: 'pointer' }}>← Voltar ao Dashboard</button>
          <h1 style={{ fontSize: '1.8rem', margin: 0 }}>🛡️ Gestão de Vendas e CRM</h1>
          <p style={{ color: 'var(--text-muted)' }}>Controle de leads e captação inicial de requisitos.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          style={{ padding: '0.8rem 1.5rem', background: 'var(--accent-primary)', color: 'var(--bg-deep)', fontWeight: 'bold' }}
        >
          + Novo Cliente/Lead
        </button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center' }}>
          <h3 style={{ fontSize: '2rem', color: 'var(--accent-gold)' }}>{clients.length}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Total de Clientes/Leads</p>
        </div>
        <div className="glass-panel" style={{ padding: '1rem', textAlign: 'center' }}>
          <h3 style={{ fontSize: '2rem', color: 'var(--status-success)' }}>{clients.filter(c => c.status === 'active').length}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Clientes Ativos</p>
        </div>
      </div>

      <div className="glass-panel" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--accent-primary)' }}>
            <tr>
              <th style={{ padding: '1rem' }}>Nome</th>
              <th style={{ padding: '1rem' }}>E-mail</th>
              <th style={{ padding: '1rem' }}>Telefone</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>Carregando dados...</td></tr>
            ) : clients.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>Nenhum lead encontrado.</td></tr>
            ) : clients.map(client => (
              <tr key={client.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                <td style={{ padding: '1rem' }}>{client.name}</td>
                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{client.email}</td>
                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{client.phone}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    padding: '0.2rem 0.6rem', 
                    borderRadius: '20px', 
                    fontSize: '0.7rem', 
                    background: client.status === 'lead' ? 'var(--status-warning)' : 'var(--status-success)',
                    color: '#000'
                  }}>
                    {client.status.toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>
                  <button 
                    onClick={() => { setSelectedClient(client); setShowProjectForm(true); }}
                    style={{ background: 'none', color: 'var(--accent-primary)', border: '1px solid var(--accent-primary)', padding: '0.3rem 0.6rem', fontSize: '0.7rem', cursor: 'pointer' }}
                  >
                    Novo Projeto
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="glass-panel animate-fade-in" style={{ padding: '2rem', width: '400px', borderRadius: 'var(--radius-lg)' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Cadastrar Novo Lead</h2>
            <form onSubmit={handleSaveClient}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Nome Completo</label>
                <input 
                  type="text" 
                  value={newClient.name}
                  onChange={e => setNewClient({...newClient, name: e.target.value})}
                  required
                  style={{ width: '100%', padding: '0.8rem', background: 'var(--bg-surface)', color: '#fff', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>E-mail</label>
                <input 
                  type="email" 
                  value={newClient.email}
                  onChange={e => setNewClient({...newClient, email: e.target.value})}
                  style={{ width: '100%', padding: '0.8rem', background: 'var(--bg-surface)', color: '#fff', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Telefone</label>
                <input 
                  type="text" 
                  value={newClient.phone}
                  onChange={e => setNewClient({...newClient, phone: e.target.value})}
                  style={{ width: '100%', padding: '0.8rem', background: 'var(--bg-surface)', color: '#fff', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" style={{ flex: 1, padding: '0.8rem', background: 'var(--accent-primary)', color: 'var(--bg-deep)', fontWeight: 'bold' }}>Salvar</button>
                <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: '0.8rem', background: 'var(--accent-industrial)', color: '#fff' }}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showProjectForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="glass-panel animate-fade-in" style={{ padding: '2rem', width: '400px', borderRadius: 'var(--radius-lg)' }}>
            <h2 style={{ marginBottom: '0.5rem' }}>Iniciar Novo Projeto</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>Cliente: <span style={{ color: '#fff' }}>{selectedClient?.name}</span></p>
            <form onSubmit={handleCreateProject}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Título do Projeto</label>
                <input 
                  type="text" 
                  value={newProject.title}
                  onChange={e => setNewProject({...newProject, title: e.target.value})}
                  required
                  placeholder="Ex: Armários Cozinha Planejada"
                  style={{ width: '100%', padding: '0.8rem', background: 'var(--bg-surface)', color: '#fff', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" style={{ flex: 1, padding: '0.8rem', background: 'var(--accent-primary)', color: 'var(--bg-deep)', fontWeight: 'bold' }}>Iniciar Estágio 1</button>
                <button type="button" onClick={() => setShowProjectForm(false)} style={{ flex: 1, padding: '0.8rem', background: 'var(--accent-industrial)', color: '#fff' }}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesModule;
