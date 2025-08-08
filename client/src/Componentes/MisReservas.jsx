import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../estilos/MisReservas.css';

const MisReservas = ({ user, token }) => {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchMisReservas();
  }, []);

  const fetchMisReservas = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get('http://localhost:8000/api/reservas/mis-reservas', { headers });
      
      // Ordenar reservas por fecha y hora
      const reservasOrdenadas = response.data.sort((a, b) => {
        const fechaA = new Date(`${a.fechaReserva}T${a.horaReserva}`);
        const fechaB = new Date(`${b.fechaReserva}T${b.horaReserva}`);
        return fechaB - fechaA; // Más recientes primero
      });
      
      setReservas(reservasOrdenadas);
    } catch (error) {
      setError('Error al cargar las reservas');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarReserva = async (reservaId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta reserva?')) {
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.delete(`http://localhost:8000/api/reservas/${reservaId}`, { headers });
      
      setSuccess('Reserva eliminada exitosamente');
      // Actualizar la lista de reservas
      setReservas(reservas.filter(reserva => reserva.id !== reservaId));
      
      // Limpiar mensaje después de 3 segundos
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Error al eliminar la reserva');
      console.error('Error:', error);
    }
  };

  const formatFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatHora = (hora) => {
    return hora.substring(0, 5);
  };

  const getEstadoReserva = (fechaReserva, horaReserva) => {
    const ahora = new Date();
    const fechaReservaCompleta = new Date(`${fechaReserva}T${horaReserva}`);
    
    if (fechaReservaCompleta < ahora) {
      return 'pasada';
    } else if (fechaReservaCompleta.toDateString() === ahora.toDateString()) {
      return 'hoy';
    } else {
      return 'futura';
    }
  };

  const getEstadoTexto = (estado) => {
    switch (estado) {
      case 'pasada': return 'Completada';
      case 'hoy': return 'Hoy';
      case 'futura': return 'Próxima';
      default: return '';
    }
  };

  const getNombreCancha = (numero) => {
    const nombres = {
      1: 'Cancha de Fútbol',
      2: 'Cancha de Vóley',
      3: 'Cancha de Básquet',
      4: 'Cancha Indoor'
    };
    return nombres[numero] || `Cancha ${numero}`;
  };

  if (loading) {
    return <div className="mis-reservas-loading">Cargando tus reservas...</div>;
  }

  return (
    <div className="mis-reservas-container">
      <div className="mis-reservas-header">
        <h1>Mis Reservas</h1>
        <p>Aquí puedes ver y gestionar todas tus reservas</p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {reservas.length === 0 ? (
        <div className="no-reservas">
          <div className="no-reservas-icon">📅</div>
          <h3>No tienes reservas aún</h3>
          <p>¡Haz tu primera reserva para empezar a jugar!</p>
          <a href="/reservar" className="btn btn-primary">Reservar Cancha</a>
        </div>
      ) : (
        <div className="reservas-grid">
          {reservas.map((reserva) => {
            const estado = getEstadoReserva(reserva.fechaReserva, reserva.horaReserva);
            return (
              <div key={reserva.id} className={`reserva-card ${estado}`}>
                <div className="reserva-header">
                  <div className="cancha-info">
                    <h3>Cancha {reserva.numeroCancha}</h3>
                    <p className="cancha-nombre">{getNombreCancha(reserva.numeroCancha)}</p>
                  </div>
                  <div className={`estado-badge ${estado}`}>
                    {getEstadoTexto(estado)}
                  </div>
                </div>

                <div className="reserva-details">
                  <div className="detail-item">
                    <span className="detail-icon">📅</span>
                    <div>
                      <strong>Fecha:</strong>
                      <p>{formatFecha(reserva.fechaReserva)}</p>
                    </div>
                  </div>

                  <div className="detail-item">
                    <span className="detail-icon">⏰</span>
                    <div>
                      <strong>Hora:</strong>
                      <p>{formatHora(reserva.horaReserva)}</p>
                    </div>
                  </div>

                  <div className="detail-item">
                    <span className="detail-icon">📝</span>
                    <div>
                      <strong>ID Reserva:</strong>
                      <p>#{reserva.id}</p>
                    </div>
                  </div>
                </div>

                <div className="reserva-actions">
                  {estado === 'futura' && (
                    <button 
                      onClick={() => handleEliminarReserva(reserva.id)}
                      className="btn btn-danger"
                    >
                      Cancelar Reserva
                    </button>
                  )}
                  {estado === 'pasada' && (
                    <div className="reserva-completada">
                      ✅ Reserva completada
                    </div>
                  )}
                  {estado === 'hoy' && (
                    <div className="reserva-hoy">
                      🎯 ¡Es hoy! Disfruta tu juego
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="reservas-stats">
        <div className="stat">
          <h3>{reservas.length}</h3>
          <p>Total de reservas</p>
        </div>
        <div className="stat">
          <h3>{reservas.filter(r => getEstadoReserva(r.fechaReserva, r.horaReserva) === 'futura').length}</h3>
          <p>Próximas reservas</p>
        </div>
        <div className="stat">
          <h3>{reservas.filter(r => getEstadoReserva(r.fechaReserva, r.horaReserva) === 'pasada').length}</h3>
          <p>Reservas completadas</p>
        </div>
      </div>
    </div>
  );
};

export default MisReservas;
