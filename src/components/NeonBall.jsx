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

  const [selectedImage, setSelectedImage] = useState(null); // Full screen modal
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Simple Markdown-lite formatter
  const formatText = (text) => {
    // Images: ![alt](url)
    let formatted = text.replace(/!\[(.*?)\]\((.*?)\)/g, (match, alt, url) => {
      return `
        <div class="image-container" style="margin: 10px 0; border-radius: 12px; overflow: hidden; border: 1px solid var(--glass-border); box-shadow: var(--neon-glow-soft); transition: all 0.3s ease;">
          <img src="${url}" alt="${alt}" class="expandable-image" style="width: 100%; display: block; cursor: pointer;" />
          <div style="padding: 8px; font-size: 0.7rem; color: var(--text-muted); background: rgba(0,0,0,0.4); text-align: center;">${alt}</div>
        </div>
      `;
    });

    // Bold: **text**
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--neon-cyan)">$1</strong>');
    // Lists: - item
    formatted = formatted.replace(/^- (.*)$/gm, '<li style="margin-left: 1rem; margin-bottom: 0.3rem">$1</li>');
    // Newlines
    formatted = formatted.replace(/\n/g, '<br />');
    return <div dangerouslySetInnerHTML={{ __html: formatted }} />;
  };

  // Delegate clicks in messages for image expansion
  useEffect(() => {
    const handleImageClick = (e) => {
        if (e.target.classList.contains('expandable-image')) {
            setSelectedImage(e.target.src);
        }
    };
    document.addEventListener('click', handleImageClick);
    return () => document.removeEventListener('click', handleImageClick);
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Por favor, envie apenas imagens.');
        return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
        const base64 = event.target.result.split(',')[1];
        const mimeType = file.type;
        
        // Adiciona a imagem à conversa visualmente
        const userMessage = { 
            role: 'user', 
            text: `![Imagem Enviada](${event.target.result})\nAnalisando imagem...`,
            imageData: base64,
            mimeType: mimeType
        };
        
        setMessages(prev => [...prev, userMessage]);
        setLoading(true);
        
        try {
            await processAIRequest([...messages, userMessage]);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
        await processAIRequest([...messages, userMessage]);
    } catch (err) {
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  const processAIRequest = async (chatHistory) => {
    try {
      // Prepara mensagens para o backend, incluindo imagens se houver
      const formattedMessages = chatHistory.map(m => ({
          role: m.role,
          text: m.text,
          image: m.imageData ? { data: m.imageData, mimeType: m.mimeType } : null
      }));

      const response = await fetch('/php/gemini_talk.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant_id: user?.tenant_id || 1,
          messages: formattedMessages,
          context: context
        })
      });

      const textResponse = await response.text();
      let data;
      try {
        data = JSON.parse(textResponse);
      } catch (e) {
        throw new Error("O servidor retornou uma resposta inválida.");
      }
      
      if (!response.ok) throw new Error(data.error || 'Erro na comunicação');

      setMessages(prev => [
        ...prev, 
        { role: 'assistant', text: data.reply }
      ]);
    } catch (error) {
      setMessages(prev => [
        ...prev, 
        { role: 'assistant', text: "⚠️ " + error.message }
      ]);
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
            backdropFilter: 'blur(10px)',
            alignItems: 'center'
          }}>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="image/*" 
                style={{ display: 'none' }} 
            />
            <button 
                type="button" 
                onClick={() => fileInputRef.current.click()}
                disabled={loading}
                style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    color: 'var(--neon-cyan)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem',
                    transition: 'all 0.3s'
                }}
                title="Enviar Imagem"
            >
                📷
            </button>

            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte ou envie uma foto..."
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
      
      {/* Full Screen Image Modal */}
      {selectedImage && (
        <div 
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                background: 'rgba(0,0,0,0.95)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'zoom-out',
                backdropFilter: 'blur(10px)',
                animation: 'fadeIn 0.3s ease'
            }}
            onClick={() => setSelectedImage(null)}
        >
            <button 
                onClick={() => setSelectedImage(null)}
                style={{
                    position: 'absolute',
                    top: '30px',
                    right: '30px',
                    background: 'rgba(255,255,255,0.1)',
                    border: 'none',
                    color: '#fff',
                    fontSize: '2rem',
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    cursor: 'pointer'
                }}
            >
                ×
            </button>
            <img 
                src={selectedImage} 
                alt="Full preview" 
                style={{ 
                    maxHeight: '90vh', 
                    maxWidth: '90vw', 
                    objectFit: 'contain', 
                    borderRadius: '8px',
                    boxShadow: '0 0 50px rgba(0,0,0,0.5)',
                    border: '1px solid rgba(255,255,255,0.1)'
                }} 
            />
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
        .expandable-image:hover {
            transform: scale(1.02);
            filter: brightness(1.1);
        }
      `}</style>
    </div>
  );
};

export default NeonBall;
