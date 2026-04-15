import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser, ROLES } from '../context/UserContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useUser();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const user = login(email, password);
    
    if (user.role === ROLES.SAAS_MASTER || user.role === ROLES.ADMIN) {
      navigate('/admin');
    } else {
      navigate('/projetista');
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'radial-gradient(circle at center, #1a1c23 0%, #000 100%)',
      padding: '2rem'
    }}>
      <div className="glass-panel animate-fade-in" style={{ 
        width: '100%', 
        maxWidth: '450px', 
        padding: '3rem', 
        borderRadius: '24px',
        border: '1px solid rgba(0, 242, 255, 0.1)',
        textAlign: 'center'
      }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ 
            width: '80px', 
            height: '80px', 
            background: 'var(--neon-glow-strong)', 
            borderRadius: '50%', 
            margin: '0 auto 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            border: '2px solid var(--neon-cyan)',
            boxShadow: '0 0 20px var(--neon-cyan)'
          }}>
            🏢
          </div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', textShadow: '0 0 10px rgba(0, 242, 255, 0.3)' }}>MRsysten</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Plataforma Inteligente para Marcenarias 4.0</p>
        </div>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--neon-cyan)', fontWeight: 'bold' }}>E-MAIL DO PERFIL</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ex: admin@mrsystem.com"
              required
              style={{ 
                width: '100%', 
                padding: '1rem', 
                background: 'rgba(255,255,255,0.03)', 
                border: '1px solid var(--glass-border)', 
                borderRadius: 'var(--radius-md)',
                color: '#fff',
                outline: 'none',
                transition: '0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--neon-cyan)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--glass-border)'}
            />
          </div>
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--neon-cyan)', fontWeight: 'bold' }}>SENHA</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{ 
                width: '100%', 
                padding: '1rem', 
                background: 'rgba(255,255,255,0.03)', 
                border: '1px solid var(--glass-border)', 
                borderRadius: 'var(--radius-md)',
                color: '#fff',
                outline: 'none',
                transition: '0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--neon-cyan)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--glass-border)'}
            />
          </div>

          <button type="submit" className="primary" style={{ width: '100%', padding: '1rem', fontSize: '1rem' }}>
            Acessar Plataforma
          </button>
        </form>

        <div style={{ marginTop: '2rem', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
          <p>Dica: Use "admin@..." ou "master@..." para testar perfis.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
