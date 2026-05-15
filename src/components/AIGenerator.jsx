import React, { useState } from 'react';

const AIGenerator = ({ tenantId = 1 }) => {
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/php/gemini_api.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tenant_id: tenantId,
          prompt: prompt,
          image: image // Envia a imagem em Base64 se existir
        })
      });

      if (!response.ok) {
        throw new Error('Falha ao conectar com o servidor da IA.');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Erro desconhecido.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', marginTop: '1rem' }}>
      <h3 style={{ marginBottom: '1rem', color: 'var(--neon-cyan)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span>🤖</span> IA Marcenaria - Fluxo de Design
      </h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
        1. Tire uma foto do ambiente (opcional). <br/>
        2. Descreva os móveis que deseja posicionar. <br/>
        A IA fará a proporção real e gerará o layout 3D.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
           <label style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Foto do Ambiente (Opcional):</label>
           <input 
            type="file" 
            accept="image/*" 
            onChange={handleImageChange}
            style={{ 
              fontSize: '0.8rem', 
              color: 'var(--text-muted)',
              background: 'rgba(255,255,255,0.05)',
              padding: '0.5rem',
              borderRadius: 'var(--radius-sm)'
            }}
           />
           {image && (
             <div style={{ marginTop: '0.5rem', position: 'relative', width: 'fit-content' }}>
               <img src={image} alt="Preview" style={{ height: '80px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--neon-cyan)' }} />
               <button 
                onClick={() => setImage(null)}
                style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', border: 'none', borderRadius: '50%', width: '20px', height: '20px', color: 'white', cursor: 'pointer', fontSize: '10px' }}
               >X</button>
             </div>
           )}
        </div>

        <textarea 
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ex: Criar um guarda-roupa de 3 portas na parede da esquerda..."
          rows={3}
          style={{ 
            width: '100%', 
            padding: '1rem', 
            background: 'rgba(0,0,0,0.3)', 
            color: '#fff', 
            border: '1px solid var(--glass-border)', 
            borderRadius: 'var(--radius-md)', 
            outline: 'none',
            resize: 'vertical',
            fontFamily: 'inherit'
          }}
        />

        <button 
          className="primary" 
          onClick={handleGenerate} 
          disabled={loading || !prompt.trim()}
          style={{ alignSelf: 'flex-start', padding: '0.8rem 1.5rem', opacity: loading ? 0.7 : 1 }}
        >
          {loading ? '🧠 Analisando Ambiente & Gerando...' : '✨ Gerar Projeto Proporcional'}
        </button>
      </div>

      {error && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--status-error)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--radius-md)' }}>
          {error}
        </div>
      )}

      {result && (
        <div style={{ marginTop: '1.5rem' }}>
          <h4 style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--status-success)' }}>JSON Gerado (Pronto para o Motor 3D):</h4>
          <pre style={{ 
            background: 'rgba(0,0,0,0.5)', 
            padding: '1rem', 
            borderRadius: 'var(--radius-md)', 
            overflowX: 'auto',
            fontSize: '0.8rem',
            color: 'var(--text-dim)',
            border: '1px solid var(--glass-border)'
          }}>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default AIGenerator;
