import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import '../estilos/Dashboard.css';

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState({
    totalReservas: 0,
    reservasHoy: 0,
    proximaReserva: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Obtener mis reservas
      const response = await axios.get('http://localhost:8000/api/reservas/mis-reservas', { headers });
      const misReservas = response.data;

      // Calcular estadísticas
      const hoy = new Date().toISOString().split('T')[0];
      const reservasHoy = misReservas.filter(reserva => reserva.fechaReserva === hoy);
      
      // Encontrar la próxima reserva
      const ahora = new Date();
      const reservasFuturas = misReservas.filter(reserva => {
        const fechaReserva = new Date(`${reserva.fechaReserva}T${reserva.horaReserva}`);
        return fechaReserva > ahora;
      }).sort((a, b) => {
        const fechaA = new Date(`${a.fechaReserva}T${a.horaReserva}`);
        const fechaB = new Date(`${b.fechaReserva}T${b.horaReserva}`);
        return fechaA - fechaB;
      });

      setStats({
        totalReservas: misReservas.length,
        reservasHoy: reservasHoy.length,
        proximaReserva: reservasFuturas[0] || null
      });
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES');
  };

  const formatHora = (hora) => {
    return hora.substring(0, 5);
  };

  if (loading) {
    return <div className="dashboard-loading">Cargando...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Bienvenido de vuelta, <strong>{user?.userName}</strong></p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{stats.totalReservas}</h3>
            <p>Total de Reservas</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>{stats.reservasHoy}</h3>
            <p>Reservas Hoy</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏰</div>
          <div className="stat-content">
            {stats.proximaReserva ? (
              <>
                <h3>Cancha {stats.proximaReserva.numeroCancha}</h3>
                <p>{formatFecha(stats.proximaReserva.fechaReserva)} - {formatHora(stats.proximaReserva.horaReserva)}</p>
              </>
            ) : (
              <>
                <h3>Sin reservas</h3>
                <p>No tienes próximas reservas</p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Acciones Rápidas</h2>
        <div className="actions-grid">
          <Link to="/reservar" className="action-card">
            <div className="action-icon">🏆</div>
            <h3>Reservar Cancha</h3>
            <p>Haz una nueva reserva</p>
          </Link>

          <Link to="/mis-reservas" className="action-card">
            <div className="action-icon">📋</div>
            <h3>Mis Reservas</h3>
            <p>Ver y gestionar reservas</p>
          </Link>
        </div>
      </div>

      <div className="canchas-disponibles">
        <h2>Canchas Disponibles</h2>
        <div className="canchas-grid">
          <div className="cancha-info">
            <div className="cancha-number">1</div>
            <h4>Cancha de Fútbol</h4>
            <p>Ideal para fútbol</p>
          </div>
          <div className="cancha-info">
            <div className="cancha-number">2</div>
            <h4>Cancha de Vóley</h4>
            <p>Voleibol y deportes de red</p>
          </div>
          <div className="cancha-info">
            <div className="cancha-number">3</div>
            <h4>Cancha de Básquet</h4>
            <p>Baloncesto y deportes similares</p>
          </div>
          <div className="cancha-info">
            <div className="cancha-number">4</div>
            <h4>Cancha Indoor</h4>
            <p>Deportes bajo techo</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
