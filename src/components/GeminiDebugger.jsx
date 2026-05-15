import React, { useState } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";

const GeminiDebugger = () => {
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [response, setResponse] = useState('');
  const [errorDetails, setErrorDetails] = useState('');
  const [availableModels, setAvailableModels] = useState([]);

  const testConnection = async () => {
    if (!apiKey.startsWith('AIza') && !apiKey.startsWith('AQ')) {
      alert('Esta chave não parece ser uma chave Google Válida (deve começar com AIza ou AQ).');
      return;
    }

    setStatus('loading');
    setResponse('');
    setErrorDetails('');

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      
      // Tentar listar modelos primeiro para ver o que a chave enxerga
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        if (data.models) {
          setAvailableModels(data.models.map(m => m.name.replace('models/', '')));
        }
      } catch (e) {
        console.warn('Não foi possível listar modelos:', e);
      }

      const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });
      
      const result = await model.generateContent("Diga 'Conexão OK' se estiver funcionando.");
      const text = result.response.text();
      
      setResponse(text);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrorDetails(err.message || 'Erro desconhecido');
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', margin: '1rem 0', border: '1px solid rgba(255,255,b255,0.1)' }}>
      <h3 style={{ fontSize: '1rem', color: 'var(--neon-cyan)', marginBottom: '1rem' }}>🛡️ Diagnóstico de SDK (Frontend)</h3>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
        Cole sua chave abaixo para testar a conexão direta do navegador com o Google. Isso ignora o PHP e o servidor local.
      </p>
      
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input 
          type="password" 
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Cole sua chave AIza... ou AQ... aqui"
          style={{ flex: 1, padding: '0.6rem', background: 'rgba(0,0,0,0.3)', color: '#fff', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}
        />
        <button 
          className="primary" 
          onClick={testConnection}
          disabled={status === 'loading'}
          style={{ padding: '0.6rem 1rem' }}
        >
          {status === 'loading' ? '⏳ Testando...' : 'Testar Chave'}
        </button>
      </div>

      {status === 'success' && (
        <div style={{ padding: '0.8rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--status-success)', color: 'var(--status-success)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
          ✅ <strong>Sucesso!</strong> A IA respondeu: "{response}"
          <br />Se aqui funciona e no projeto 3D não, o problema é na configuração do seu PHP (CURL).
        </div>
      )}

      {status === 'error' && (
        <div style={{ padding: '0.8rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-error)', color: 'var(--status-error)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
          ❌ <strong>Erro no SDK:</strong>
          <pre style={{ fontSize: '0.7rem', marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>{errorDetails}</pre>
          
          {availableModels.length > 0 && (
            <div style={{ marginTop: '0.8rem', paddingTop: '0.8rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '0.75rem', color: '#fff', marginBottom: '0.4rem' }}>📦 <strong>Modelos disponíveis para sua chave:</strong></div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                {availableModels.map(m => (
                  <span key={m} style={{ padding: '2px 6px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', fontSize: '0.65rem' }}>{m}</span>
                ))}
              </div>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                Se "gemini-3.1-flash-lite-preview" não estiver na lista acima, sua chave não tem permissão para ele.
              </p>
            </div>
          )}

          <div style={{ marginTop: '0.8rem', fontSize: '0.75rem', color: '#fff' }}>
            <strong>Possíveis causas:</strong>
            <ul style={{ paddingLeft: '1.2rem', marginTop: '0.3rem' }}>
              <li><strong>API Desativada:</strong> Clique aqui para ativar: <a href="https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com" target="_blank" rel="noreferrer" style={{ color: 'var(--neon-cyan)' }}>Google Cloud Library</a></li>
              <li>Sua chave `AQ.` pode estar vinculada a um projeto sem a API "Generative Language" habilitada.</li>
              <li>A chave ainda não propagou no sistema do Google (aguarde 2 minutos).</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeminiDebugger;
