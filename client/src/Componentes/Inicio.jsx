import React from 'react';
import { Link } from 'react-router-dom';
import '../estilos/Inicio.css';

const Inicio = () => {
  return (
    <div className="inicio-container">
      <div className="inicio-content">
        <div className="header-logo">
          <h1>Sistema de Reservas</h1>
          <h2>Canchas EPN</h2>
          <div className="logo-epn">⚽</div>
        </div>
        
        <div className="welcome-text">
          <p>Bienvenido al sistema de reservas de canchas de la EPN</p>
          <p>Reserva tu cancha favorita de manera fácil y rápida</p>
        </div>

        <div className="canchas-info">
          <h3>Disponemos de 4 canchas:</h3>
          <div className="canchas-grid">
            <div className="cancha-card">
              <div className="cancha-number">1</div>
              <p>Cancha de Fútbol</p>
            </div>
            <div className="cancha-card">
              <div className="cancha-number">2</div>
              <p>Cancha de Vóley</p>
            </div>
            <div className="cancha-card">
              <div className="cancha-number">3</div>
              <p>Cancha de Básquet</p>
            </div>
            <div className="cancha-card">
              <div className="cancha-number">4</div>
              <p>Cancha Indoor</p>
            </div>
          </div>
        </div>

        <div className="horarios-info">
          <h3>Horarios de Atención:</h3>
          <p><strong>8:00 AM - 4:00 PM</strong></p>
          <p>Reservas cada hora</p>
        </div>

        <div className="auth-buttons">
          <Link to="/login" className="btn btn-primary">
            Iniciar Sesión
          </Link>
          <Link to="/register" className="btn btn-secondary">
            Registrarse
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Inicio;
