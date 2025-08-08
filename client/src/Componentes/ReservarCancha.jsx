import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../estilos/ReservarCancha.css';

const ReservarCancha = ({ user, token }) => {
  const [formData, setFormData] = useState({
    fechaReserva: '',
    horaReserva: '',
    numeroCancha: 1
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reservasExistentes, setReservasExistentes] = useState([]);

  // Generar horarios disponibles (8 AM - 4 PM)
  const horariosDisponibles = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'
  ];

  useEffect(() => {
    if (formData.fechaReserva) {
      fetchReservasPorFecha();
    }
  }, [formData.fechaReserva]);

  const fetchReservasPorFecha = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get(
        `http://localhost:8000/api/reservas/fecha/${formData.fechaReserva}`,
        { headers }
      );
      setReservasExistentes(response.data);
    } catch (error) {
      console.error('Error al cargar reservas:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const isHorarioOcupado = (hora, cancha) => {
    return reservasExistentes.some(
      reserva => reserva.horaReserva === `${hora}:00` && reserva.numeroCancha === parseInt(cancha)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validar fecha futura
    const fechaSeleccionada = new Date(formData.fechaReserva);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    if (fechaSeleccionada < hoy) {
      setError('No puedes reservar en fechas pasadas');
      setLoading(false);
      return;
    }

    // Verificar disponibilidad
    if (isHorarioOcupado(formData.horaReserva, formData.numeroCancha)) {
      setError('Este horario ya está ocupado para la cancha seleccionada');
      setLoading(false);
      return;
    }

    try {
      const dataToSend = {
        ...formData,
        horaReserva: `${formData.horaReserva}:00`,
        usuarioId: user.id
      };

      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.post('http://localhost:8000/api/reservas', dataToSend, { headers });
      
      if (response.data) {
        setSuccess('¡Reserva creada exitosamente!');
        setFormData({
          fechaReserva: '',
          horaReserva: '',
          numeroCancha: 1
        });
        // Actualizar reservas existentes
        if (formData.fechaReserva) {
          fetchReservasPorFecha();
        }
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Error al crear la reserva');
    } finally {
      setLoading(false);
    }
  };

  // Obtener fecha mínima (hoy)
  const getFechaMinima = () => {
    return new Date().toISOString().split('T')[0];
  };

  return (
    <div className="reservar-container">
      <div className="reservar-header">
        <h1>Reservar Cancha</h1>
        <p>Selecciona la fecha, hora y cancha para tu reserva</p>
      </div>

      <div className="reservar-content">
        <div className="form-section">
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <form onSubmit={handleSubmit} className="reserva-form">
            <div className="form-group">
              <label htmlFor="fechaReserva">Fecha de Reserva:</label>
              <input
                type="date"
                id="fechaReserva"
                name="fechaReserva"
                value={formData.fechaReserva}
                onChange={handleChange}
                min={getFechaMinima()}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="numeroCancha">Cancha:</label>
              <select
                id="numeroCancha"
                name="numeroCancha"
                value={formData.numeroCancha}
                onChange={handleChange}
                required
              >
                <option value={1}>Cancha 1 - Fútbol</option>
                <option value={2}>Cancha 2 - Vóley</option>
                <option value={3}>Cancha 3 - Básquet</option>
                <option value={4}>Cancha 4 - Indoor</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="horaReserva">Hora:</label>
              <select
                id="horaReserva"
                name="horaReserva"
                value={formData.horaReserva}
                onChange={handleChange}
                required
              >
                <option value="">Selecciona una hora</option>
                {horariosDisponibles.map(hora => (
                  <option 
                    key={hora} 
                    value={hora}
                    disabled={formData.fechaReserva && isHorarioOcupado(hora, formData.numeroCancha)}
                  >
                    {hora} {formData.fechaReserva && isHorarioOcupado(hora, formData.numeroCancha) ? '(Ocupado)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creando reserva...' : 'Crear Reserva'}
            </button>
          </form>
        </div>

        {formData.fechaReserva && (
          <div className="disponibilidad-section">
            <h3>Disponibilidad para {formData.fechaReserva}</h3>
            <div className="disponibilidad-grid">
              {[1, 2, 3, 4].map(cancha => (
                <div key={cancha} className="cancha-disponibilidad">
                  <h4>Cancha {cancha}</h4>
                  <div className="horarios-grid">
                    {horariosDisponibles.map(hora => (
                      <div 
                        key={`${cancha}-${hora}`}
                        className={`horario-slot ${isHorarioOcupado(hora, cancha) ? 'ocupado' : 'disponible'}`}
                      >
                        {hora}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReservarCancha;
