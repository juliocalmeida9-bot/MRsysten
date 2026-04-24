import React, { useState, useRef, useEffect } from 'react';
import { useUser } from '../context/UserContext';

const NeonBall = ({ context = {} }) => {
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
        { role: 'assistant', text: `Olá, **${user.name}**! Sou o **MR Assistant**. Como posso ajudar com os projetos da sua marcenaria hoje?` }
      ]);
    }
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isOpen, loading]);

  const clearChat = () => {
    setMessages([
      { role: 'assistant', text: `Chat reiniciado. Como posso ajudar agora?` }
    ]);
  };

  if (!user) return null;

  // Simple Markdown-lite formatter
  const formatText = (text) => {
    // Bold: **text**
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--neon-cyan)">$1</strong>');
    // Lists: - item
    formatted = formatted.replace(/^- (.*)$/gm, '<li style="margin-left: 1rem; margin-bottom: 0.3rem">$1</li>');
    // Newlines
    formatted = formatted.replace(/\n/g, '<br />');
    return <div dangerouslySetInnerHTML={{ __html: formatted }} />;
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/php/gemini_talk.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant_id: user?.tenant_id || 1,
          messages: [...messages, userMessage],
          context: context
        })
      });

      const textResponse = await response.text();
      console.log('Resposta bruta do servidor:', textResponse);

      let data;
      try {
        data = JSON.parse(textResponse);
      } catch (e) {
        console.error('Erro ao analisar JSON. Texto recebido:', textResponse);
        throw new Error("O servidor retornou uma resposta inválida (não JSON). Verifique os logs do PHP.");
      }
      
      if (response.status === 429) {
        throw new Error("Limite de requisições atingido. Por favor, aguarde alguns segundos e tente novamente.");
      }

      if (!response.ok) {
        // Tratar erro estruturado do Gemini ou erro de string do PHP
        const errorMessage = typeof data.error === 'object' 
          ? (data.error.message || JSON.stringify(data.error)) 
          : (data.error || 'Erro na comunicação com a IA');
        throw new Error(errorMessage);
      }

      setMessages(prev => [
        ...prev, 
        { role: 'assistant', text: data.reply }
      ]);
    } catch (error) {
      console.error('Erro no chatbot:', error);
      
      // Limpar mensagens de erro técnicas para o usuário, mas manter a essência
      let userFriendlyError = error.message;
      if (userFriendlyError.includes('Unexpected token')) {
        userFriendlyError = "O servidor PHP não respondeu corretamente. Verifique se o Laragon está ligado.";
      }

      setMessages(prev => [
        ...prev, 
        { role: 'assistant', text: "⚠️ " + (userFriendlyError || "Desculpe, ocorreu um erro inesperado. Tente novamente.") }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      {isOpen && (
        <div className="glass-panel animate-fade-in" style={{ 
          marginBottom: '20px', 
          width: '380px', 
          height: '520px',
          padding: '0', 
          borderRadius: 'var(--radius-lg)',
          border: '1px solid rgba(0, 242, 255, 0.3)',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.9)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          {/* Header */}
          <div style={{ 
            padding: '1.2rem', 
            background: 'linear-gradient(90deg, rgba(0, 242, 255, 0.1), transparent)', 
            borderBottom: '1px solid var(--glass-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.8rem'
          }}>
             <div style={{ 
               width: '32px', 
               height: '32px', 
               background: 'var(--neon-cyan)', 
               borderRadius: '50%', 
               display: 'flex', 
               alignItems: 'center', 
               justifyContent: 'center',
               boxShadow: '0 0 10px var(--neon-cyan)'
             }}>
               <span style={{ fontSize: '1.1rem' }}>🤖</span>
             </div>
             <div>
               <h3 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--neon-cyan)', letterSpacing: '0.5px' }}>MR Assistant</h3>
               <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Inteligência Operacional</p>
             </div>
             <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                <button onClick={clearChat} title="Resetar Conversa" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.9rem', cursor: 'pointer', padding: '5px' }}>↺</button>
                <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer', padding: '5px' }}>×</button>
             </div>
          </div>
          
          {/* Messages Container */}
          <div ref={scrollRef} style={{ 
            flex: 1, 
            padding: '1.5rem', 
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.2rem',
            background: 'rgba(0,0,0,0.2)'
          }}>
            {messages.map((m, i) => (
              <div key={i} style={{ 
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                background: m.role === 'user' ? 'linear-gradient(135deg, var(--neon-cyan), #00a2ff)' : 'rgba(255,255,255,0.03)',
                color: m.role === 'user' ? '#000' : '#f1f5f9',
                padding: '0.9rem 1.1rem',
                borderRadius: m.role === 'user' ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                maxWidth: '85%',
                fontSize: '0.88rem',
                lineHeight: '1.5',
                border: m.role !== 'user' ? '1px solid var(--glass-border)' : 'none',
                boxShadow: m.role === 'user' ? '0 4px 15px rgba(0, 242, 255, 0.2)' : 'none',
                animation: 'fadeIn 0.3s ease-out forwards'
              }}>
                {formatText(m.text)}
              </div>
            ))}
            {loading && (
              <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
                <div className="typing-dot" style={{ width: '6px', height: '6px', background: 'var(--neon-cyan)', borderRadius: '50%', animation: 'typingPulse 1s infinite 0s' }}></div>
                <div className="typing-dot" style={{ width: '6px', height: '6px', background: 'var(--neon-cyan)', borderRadius: '50%', animation: 'typingPulse 1s infinite 0.2s' }}></div>
                <div className="typing-dot" style={{ width: '6px', height: '6px', background: 'var(--neon-cyan)', borderRadius: '50%', animation: 'typingPulse 1s infinite 0.4s' }}></div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '4px' }}>Analisando...</span>
              </div>
            )}
          </div>

          {/* Input form */}
          <form onSubmit={handleSend} style={{ 
            padding: '1.2rem', 
            borderTop: '1px solid var(--glass-border)',
            display: 'flex',
            gap: '0.8rem',
            background: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(10px)'
          }}>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte sobre projetos ou estoque..."
              disabled={loading}
              style={{ 
                flex: 1, 
                padding: '0.8rem 1.2rem', 
                borderRadius: '24px', 
                border: '1px solid var(--glass-border)',
                background: 'rgba(255,255,255,0.05)',
                color: '#fff',
                outline: 'none',
                fontFamily: 'inherit',
                fontSize: '0.9rem',
                transition: 'var(--transition-smooth)'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--neon-cyan)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--glass-border)'}
            />
            <button type="submit" disabled={!input.trim() || loading} style={{ 
              width: '44px', 
              height: '44px', 
              borderRadius: '50%', 
              background: input.trim() && !loading ? 'var(--neon-cyan)' : 'rgba(255,255,255,0.05)',
              color: '#000',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
              transition: 'var(--transition-smooth)',
              boxShadow: input.trim() && !loading ? '0 0 15px rgba(0, 242, 255, 0.4)' : 'none'
            }}>
              <span style={{ fontSize: '1.2rem', transform: 'translateX(2px)' }}>➤</span>
            </button>
          </form>
        </div>
      )}
      
      {/* Floating Action Button */}
      <div 
        className="neon-ball" 
        onClick={() => setIsOpen(!isOpen)}
        title="Falar com IA"
        style={{
          boxShadow: isOpen ? '0 0 40px var(--neon-cyan)' : 'var(--neon-glow-strong)',
          transform: isOpen ? 'scale(0.9)' : 'scale(1)'
        }}
      >
        <span style={{ transform: isOpen ? 'rotate(45deg)' : 'none', transition: '0.3s', display: 'block' }}>
          {isOpen ? '+' : '🔮'}
        </span>
      </div>

      <style>{`
        @keyframes typingPulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

export default NeonBall;
