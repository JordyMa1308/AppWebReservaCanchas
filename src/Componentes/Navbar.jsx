import React from 'react';
import { Link } from 'react-router-dom';
import '../estilos/Navbar.css';

const Navbar = ({ setAuth, user }) => {
  const handleLogout = () => {
    // Limpiar localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Actualizar estado de autenticación
    setAuth({
      isAuthenticated: false,
      user: null,
      token: null
    });
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/dashboard">
            <span className="logo">⚽</span>
            Canchas EPN
          </Link>
        </div>

        <div className="navbar-menu">
          <div className="navbar-nav">
            <Link to="/dashboard" className="nav-link">
              Dashboard
            </Link>
            <Link to="/reservar" className="nav-link">
              Reservar Cancha
            </Link>
            <Link to="/mis-reservas" className="nav-link">
              Mis Reservas
            </Link>
          </div>

          <div className="navbar-user">
            <span className="user-name">¡Hola, {user?.userName}!</span>
            <button onClick={handleLogout} className="logout-btn">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
