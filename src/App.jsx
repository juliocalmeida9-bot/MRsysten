import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider, useUser, ROLES } from './context/UserContext';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import ProjectDesigner from './pages/ProjectDesigner';
import BedroomDesigner from './pages/BedroomDesigner';
import ModulationWorkspace from './pages/ModulationWorkspace';
import { Environment3DProvider } from './context/Environment3DContext';

// Componente para proteger rotas por nível de acesso
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useUser();
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

// Componente para redirecionar o usuário logado para sua home correspondente
const HomeRedirect = () => {
  const { user } = useUser();
  if (!user) return <Navigate to="/login" />;
  
  // Adm SaaS e Dono da Marcenaria vão para o Painel Admin
  if (user.role === ROLES.SAAS_MASTER || user.role === ROLES.ADMIN) {
    return <Navigate to="/admin" />;
  }
  
  // Vendedor, Marceneiro e Financeiro vão para a Central de Projetos (onde a Bola Neon filtra o acesso)
  return <Navigate to="/projetista" />;
};

function App() {
  return (
    <UserProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute allowedRoles={[ROLES.SAAS_MASTER, ROLES.ADMIN]}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/projetista" 
          element={
            <ProtectedRoute allowedRoles={[
              ROLES.VENDEDOR, 
              ROLES.PROJETISTA, 
              ROLES.PRODUCAO, 
              ROLES.FINANCEIRO, 
              ROLES.MONTADOR,
              ROLES.ADMIN, 
              ROLES.SAAS_MASTER
            ]}>
              <ProjectDesigner />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/quarto3d" 
          element={
            <ProtectedRoute allowedRoles={[
              ROLES.VENDEDOR, 
              ROLES.PROJETISTA, 
              ROLES.PRODUCAO, 
              ROLES.FINANCEIRO, 
              ROLES.MONTADOR,
              ROLES.ADMIN, 
              ROLES.SAAS_MASTER
            ]}>
              <BedroomDesigner />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/modulation/:projectId" 
          element={
            <ProtectedRoute allowedRoles={[
              ROLES.VENDEDOR, 
              ROLES.PROJETISTA, 
              ROLES.PRODUCAO, 
              ROLES.FINANCEIRO, 
              ROLES.MONTADOR,
              ROLES.ADMIN, 
              ROLES.SAAS_MASTER
            ]}>
              <Environment3DProvider>
                <ModulationWorkspace />
              </Environment3DProvider>
            </ProtectedRoute>
          } 
        />

        <Route path="/" element={<HomeRedirect />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </UserProvider>
  );
}

export default App;
