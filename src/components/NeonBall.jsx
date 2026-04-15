import React, { useState, useRef, useEffect } from 'react';
import { useUser } from '../context/UserContext';

const NeonBall = () => {
  const { user } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Define initial message safely using useEffect
  useEffect(() => {
    if (user && messages.length === 0) {
      setMessages([
        { role: 'assistant', text: `Olá, ${user.name}! Sou a IA do M.R. System. Como posso ajudar com os projetos da sua marcenaria hoje?` }
      ]);
    }
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  if (!user) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    // Simulando uma resposta da IA bot de consulta. 
    // Em produção, conectaríamos a um endpoint php/chat_api.php
    setTimeout(() => {
      setMessages(prev => [
        ...prev, 
        { role: 'assistant', text: "No momento, estou analisando o catálogo de materiais e projetos salvos. Já possuo integração via o painel central para gerar projetos em JSON (Estágio 2), mas logo estarei 100% interativa por aqui também!" }
      ]);
      setLoading(false);
    }, 1500);
  };

  return (
    <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      {isOpen && (
        <div className="glass-panel animate-fade-in" style={{ 
          marginBottom: '20px', 
          width: '350px', 
          height: '450px',
          padding: '0', 
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--neon-cyan)',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.8)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          {/* Header */}
          <div style={{ 
            padding: '1rem', 
            background: 'rgba(0, 242, 255, 0.1)', 
            borderBottom: '1px solid var(--neon-cyan)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.8rem'
          }}>
             <span style={{ fontSize: '1.5rem', textShadow: '0 0 10px var(--neon-cyan)' }}>🤖</span>
             <div>
               <h3 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--neon-cyan)' }}>MRsysten IA</h3>
               <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)' }}>Chat Bot de Consulta Virtual</p>
             </div>
             <button onClick={() => setIsOpen(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer' }}>×</button>
          </div>
          
          {/* Messages Container */}
          <div ref={scrollRef} style={{ 
            flex: 1, 
            padding: '1rem', 
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            {messages.map((m, i) => (
              <div key={i} style={{ 
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                background: m.role === 'user' ? 'var(--neon-cyan)' : 'rgba(255,255,255,0.05)',
                color: m.role === 'user' ? '#000' : '#fff',
                padding: '0.8rem',
                borderRadius: m.role === 'user' ? '12px 12px 0 12px' : '12px 12px 12px 0',
                maxWidth: '85%',
                fontSize: '0.85rem',
                border: m.role !== 'user' ? '1px solid var(--glass-border)' : 'none'
              }}>
                {m.text}
              </div>
            ))}
            {loading && (
              <div style={{ alignSelf: 'flex-start', color: 'var(--neon-cyan)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="dot-pulse">Pensando...</span>
              </div>
            )}
          </div>

          {/* Input form */}
          <form onSubmit={handleSend} style={{ 
            padding: '1rem', 
            borderTop: '1px solid var(--glass-border)',
            display: 'flex',
            gap: '0.5rem',
            background: 'rgba(0,0,0,0.5)'
          }}>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite sua dúvida..."
              style={{ 
                flex: 1, 
                padding: '0.8rem', 
                borderRadius: '20px', 
                border: '1px solid var(--glass-border)',
                background: 'rgba(255,255,255,0.05)',
                color: '#fff',
                outline: 'none',
                fontFamily: 'inherit',
                fontSize: '0.85rem'
              }}
            />
            <button type="submit" disabled={!input.trim()} style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '50%', 
              background: input.trim() ? 'var(--neon-cyan)' : 'var(--glass-border)',
              color: '#000',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: input.trim() ? 'pointer' : 'not-allowed',
              transition: 'var(--transition-smooth)'
            }}>
              ➤
            </button>
          </form>
        </div>
      )}
      
      {/* Floating Action Button */}
      <div 
        className="neon-ball" 
        onClick={() => setIsOpen(!isOpen)}
        title="Falar com IA"
      >
        <span style={{ transform: isOpen ? 'rotate(45deg)' : 'none', transition: '0.3s' }}>
          {isOpen ? '+' : '🔮'}
        </span>
      </div>
    </div>
  );
};

export default NeonBall;
