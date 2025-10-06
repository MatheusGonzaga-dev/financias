import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ContasPagar from './pages/ContasPagar';
import Receitas from './pages/Receitas';
import Categorias from './pages/Categorias';
import Metas from './pages/Metas';
import Layout from './components/Layout';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="contas-pagar" element={<ContasPagar />} />
            <Route path="receitas" element={<Receitas />} />
            <Route path="categorias" element={<Categorias />} />
            <Route path="metas" element={<Metas />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

