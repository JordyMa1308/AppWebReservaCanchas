const ReservasController = require('../controllers/reservas.controller');
const { protect } = require('../middleware/auth.middleware');

module.exports = function(app){
    // Todas las rutas de reservas están protegidas
    app.post("/api/reservas", protect, ReservasController.createReserva);
    app.get("/api/reservas", protect, ReservasController.getAllReservas);
    app.get("/api/reservas/mis-reservas", protect, ReservasController.getMisReservas);
    app.get("/api/reservas/fecha/:fecha", protect, ReservasController.getReservasPorFecha);
    app.get("/api/reservas/cancha/:numeroCancha", protect, ReservasController.getReservasPorCancha);
    app.get("/api/reservas/:id", protect, ReservasController.getReservabyId);
    app.put("/api/reservas/:id", protect, ReservasController.updateReserva);
    app.delete("/api/reservas/:id", protect, ReservasController.deleteReserva);
};
