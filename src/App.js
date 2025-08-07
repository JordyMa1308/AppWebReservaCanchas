import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Importar componentes
import Inicio from './Componentes/Inicio';
import Login from './Componentes/Login';
import Register from './Componentes/Register';
import Dashboard from './Componentes/Dashboard';
import ReservarCancha from './Componentes/ReservarCancha';
import MisReservas from './Componentes/MisReservas';
import Navbar from './Componentes/Navbar';

function App() {
  const [auth, setAuth] = useState({
    isAuthenticated: false,
    user: null,
    token: null
  });

  // Verificar si hay un token guardado al cargar la app
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      setAuth({
        isAuthenticated: true,
        user: JSON.parse(user),
        token: token
      });
    }
  }, []);

  return (
    <Router>
      <div className="App">
        {auth.isAuthenticated && <Navbar setAuth={setAuth} user={auth.user} />}
        
        <Routes>
          {/* Rutas públicas - no requieren autenticación */}
          <Route path="/" element={!auth.isAuthenticated ? <Inicio /> : <Navigate to="/dashboard" />} />
          <Route path="/login" element={!auth.isAuthenticated ? <Login setAuth={setAuth} /> : <Navigate to="/dashboard" />} />
          <Route path="/register" element={!auth.isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />
          
          {/* Rutas protegidas - requieren autenticación */}
          <Route path="/dashboard" element={auth.isAuthenticated ? <Dashboard user={auth.user} /> : <Navigate to="/login" />} />
          <Route path="/reservar" element={auth.isAuthenticated ? <ReservarCancha user={auth.user} token={auth.token} /> : <Navigate to="/login" />} />
          <Route path="/mis-reservas" element={auth.isAuthenticated ? <MisReservas user={auth.user} token={auth.token} /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
