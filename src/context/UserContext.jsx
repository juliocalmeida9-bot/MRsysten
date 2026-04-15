import React, { createContext, useContext, useState, useEffect } from 'react';

const UserContext = createContext();

export const ROLES = {
  SAAS_MASTER: 'SAAS_MASTER',
  ADMIN: 'ADMIN',
  VENDEDOR: 'VENDEDOR',
  PROJETISTA: 'PROJETISTA',
  PRODUCAO: 'PRODUCAO',
  MONTADOR: 'MONTADOR',
  FINANCEIRO: 'FINANCEIRO'
};

export const STAGES = [
  { id: 1, title: 'Vendas e Cadastro', icon: '👤', role: [ROLES.VENDEDOR, ROLES.ADMIN, ROLES.SAAS_MASTER] },
  { id: 2, title: 'Modulação', icon: '📐', role: [ROLES.PROJETISTA, ROLES.ADMIN, ROLES.SAAS_MASTER] },
  { id: 3, title: 'Geração Técnica', icon: '⚙️', role: [ROLES.PROJETISTA, ROLES.ADMIN, ROLES.SAAS_MASTER, ROLES.PRODUCAO] },
  { id: 4, title: 'Controle de Produção', icon: '🏭', role: [ROLES.PRODUCAO, ROLES.ADMIN, ROLES.SAAS_MASTER] },
  { id: 5, title: 'Gestão de Estoque', icon: '📦', role: [ROLES.PRODUCAO, ROLES.ADMIN, ROLES.SAAS_MASTER] },
  { id: 6, title: 'Financeiro', icon: '💰', role: [ROLES.FINANCEIRO, ROLES.ADMIN, ROLES.SAAS_MASTER] },
  { id: 7, title: 'Assistente de Montagem', icon: '🔧', role: [ROLES.PRODUCAO, ROLES.MONTADOR, ROLES.ADMIN, ROLES.SAAS_MASTER] },
  { id: 8, title: 'Finalização', icon: '✅', role: [ROLES.ADMIN, ROLES.SAAS_MASTER, ROLES.FINANCEIRO] },
];

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('mrsystem_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [apiConfig, setApiConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      localStorage.setItem('mrsystem_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('mrsystem_user');
    }
  }, [user]);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api?action=config');
        const data = await response.json();
        setApiConfig(data);
      } catch (error) {
        setApiConfig({ GEMINI_API_KEY: 'CHAVE_OFFLINE' });
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const login = (email, password) => {
    // Mock login logic mapping strictly to the 5 requested types
    let role = ROLES.VENDEDOR;
    const lowerEmail = email.toLowerCase();

    if (lowerEmail.includes('saas') || lowerEmail.includes('master')) {
      role = ROLES.SAAS_MASTER;
    } else if (lowerEmail.includes('dono')) {
      role = ROLES.ADMIN;
    } else if (lowerEmail.includes('vendedor')) {
      role = ROLES.VENDEDOR;
    } else if (lowerEmail.includes('marceneiro')) {
      role = ROLES.PRODUCAO;
    } else if (lowerEmail.includes('financeiro')) {
      role = ROLES.FINANCEIRO;
    }

    const newUser = { id: Date.now(), name: email.split('@')[0], email, role };
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    setUser(null);
  };

  const hasAccess = (stageId) => {
    if (!user) return false;
    const stage = STAGES.find(s => s.id === stageId);
    return stage ? stage.role.includes(user.role) : false;
  };

  return (
    <UserContext.Provider value={{ user, login, logout, hasAccess, ROLES, STAGES, apiConfig, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
