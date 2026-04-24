import React, { useState, useRef } from 'react';

const MAX_IMAGES = 6;
const MAX_IMAGE_SIZE = 1024; // max dimension in pixels

// Resize image to max dimension while keeping aspect ratio
function resizeImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        
        if (width <= MAX_IMAGE_SIZE && height <= MAX_IMAGE_SIZE) {
          // No resize needed, just get base64
          const base64 = e.target.result.split(',')[1];
          resolve({ data: base64, mimeType: file.type, name: file.name });
          return;
        }
        
        const ratio = Math.min(MAX_IMAGE_SIZE / width, MAX_IMAGE_SIZE / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
        
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        const dataUrl = canvas.toDataURL(file.type || 'image/jpeg', 0.85);
        const base64 = dataUrl.split(',')[1];
        resolve({ data: base64, mimeType: file.type || 'image/jpeg', name: file.name });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

const AIRoomGenerator = ({ onGenerated, tenantId = 1 }) => {
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState('');
  const fileInputRef = useRef(null);
  const dropRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = async (files) => {
    const validFiles = Array.from(files).filter(f => 
      f.type.startsWith('image/')
    ).slice(0, MAX_IMAGES - images.length);

    if (validFiles.length === 0) return;

    // Create previews
    const newPreviews = validFiles.map(f => URL.createObjectURL(f));
    setPreviews(prev => [...prev, ...newPreviews].slice(0, MAX_IMAGES));

    // Process images
    setProgress('Processando imagens...');
    const processed = await Promise.all(validFiles.map(resizeImage));
    setImages(prev => [...prev, ...processed].slice(0, MAX_IMAGES));
    setProgress('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleGenerate = async () => {
    if (images.length === 0 && !prompt.trim()) return;
    
    setLoading(true);
    setError(null);
    setProgress('🧠 Enviando imagens para a IA Gemini...');

    try {
      const response = await fetch('/php/gemini_room.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant_id: tenantId,
          prompt: prompt || 'Gere o ambiente 3D completo deste quarto com todos os móveis das imagens.',
          images: images.map(img => ({ data: img.data, mimeType: img.mimeType }))
        })
      });

      setProgress('🔧 Processando resposta da IA...');

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Erro ${response.status} no servidor.`);
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      setProgress('✅ Ambiente gerado com sucesso!');
      
      // Pass the generated data up
      if (onGenerated) {
        onGenerated(data);
      }
    } catch (err) {
      console.error('Erro na geração:', err);
      setError(err.message || 'Erro desconhecido ao gerar ambiente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      padding: '2rem',
      maxWidth: '900px',
      margin: '0 auto',
      width: '100%'
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
        <h2 style={{
          fontSize: '1.8rem',
          background: 'linear-gradient(135deg, var(--neon-cyan), var(--accent-primary))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '0.5rem'
        }}>
          🏠 Designer de Ambientes com IA
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Envie fotos dos móveis e a planta baixa — a IA Gemini gera o ambiente 3D completo
        </p>
      </div>

      {/* Drop Zone */}
      <div
        ref={dropRef}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${isDragging ? 'var(--neon-cyan)' : 'var(--glass-border)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '2rem',
          textAlign: 'center',
          cursor: 'pointer',
          background: isDragging ? 'rgba(0, 242, 255, 0.05)' : 'rgba(255,255,255,0.02)',
          transition: 'var(--transition-smooth)',
          minHeight: '150px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.8rem'
        }}
      >
        <div style={{ fontSize: '3rem', opacity: 0.6 }}>
          {isDragging ? '📥' : '📸'}
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          {isDragging 
            ? 'Solte as imagens aqui...' 
            : 'Arraste e solte as imagens dos móveis e planta baixa'
          }
        </p>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>
          ou clique para selecionar • Máximo {MAX_IMAGES} imagens • JPG, PNG, WebP
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          style={{ display: 'none' }}
        />
      </div>

      {/* Image Previews */}
      {previews.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: '0.8rem'
        }}>
          {previews.map((src, i) => (
            <div key={i} style={{
              position: 'relative',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              border: '1px solid var(--glass-border)',
              aspectRatio: '4/3',
              background: '#111'
            }}>
              <img
                src={src}
                alt={images[i]?.name || `Imagem ${i + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
              <button
                onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                style={{
                  position: 'absolute',
                  top: '4px',
                  right: '4px',
                  background: 'rgba(239,68,68,0.9)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '50%',
                  width: '24px',
                  height: '24px',
                  fontSize: '0.7rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1
                }}
              >✕</button>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'rgba(0,0,0,0.7)',
                padding: '4px 8px',
                fontSize: '0.65rem',
                color: '#ccc',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {images[i]?.name || `Imagem ${i + 1}`}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Prompt */}
      <div>
        <label style={{
          display: 'block',
          fontSize: '0.8rem',
          color: 'var(--neon-cyan)',
          fontWeight: 'bold',
          marginBottom: '0.5rem'
        }}>
          INSTRUÇÕES ADICIONAIS (opcional)
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ex: Quarto de 4x5 metros, piso de madeira clara, paredes cinza claro, guarda-roupa na parede do fundo..."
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
            fontFamily: 'inherit',
            fontSize: '0.9rem'
          }}
        />
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={loading || (images.length === 0 && !prompt.trim())}
        style={{
          padding: '1rem 2rem',
          background: loading 
            ? 'linear-gradient(135deg, #333, #555)' 
            : 'linear-gradient(135deg, var(--neon-cyan), #00a2ff)',
          color: loading ? '#aaa' : '#000',
          fontWeight: 700,
          fontSize: '1rem',
          borderRadius: 'var(--radius-md)',
          border: 'none',
          cursor: loading ? 'wait' : 'pointer',
          boxShadow: loading ? 'none' : '0 4px 20px rgba(0, 242, 255, 0.3)',
          transition: 'var(--transition-smooth)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          opacity: (images.length === 0 && !prompt.trim()) ? 0.5 : 1
        }}
      >
        {loading ? (
          <>
            <span style={{
              display: 'inline-block',
              animation: 'spin 1s linear infinite',
              fontSize: '1.2rem'
            }}>⚙️</span>
            {progress || 'Processando...'}
          </>
        ) : (
          <>✨ Gerar Ambiente 3D com IA</>
        )}
      </button>

      {/* Error */}
      {error && (
        <div style={{
          padding: '1rem',
          background: 'rgba(239, 68, 68, 0.1)',
          color: 'var(--status-error)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.85rem'
        }}>
          ❌ {error}
        </div>
      )}

      {/* Progress */}
      {loading && progress && (
        <div style={{
          padding: '1rem',
          background: 'rgba(0, 242, 255, 0.05)',
          border: '1px solid rgba(0, 242, 255, 0.2)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--neon-cyan)',
          fontSize: '0.85rem',
          textAlign: 'center',
          animation: 'fadeIn 0.3s ease'
        }}>
          {progress}
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AIRoomGenerator;
