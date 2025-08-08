const Reservas = require('../models/reservas.model');
const Usuario = require('../models/usuario.model');

module.exports.createReserva = async (req, res) => {
    try {
        const { horaReserva, fechaReserva, numeroCancha } = req.body;
        const usuarioId = req.user.id;

        // Validar que todos los campos estén presentes
        if (!horaReserva || !fechaReserva || !numeroCancha) {
            return res.status(400).json({
                message: 'Missing fields: horaReserva, fechaReserva, numeroCancha are mandatory!'
            });
        }

        // Verificar si ya existe una reserva en esa fecha, hora y cancha
        const reservaExistente = await Reservas.findOne({
            where: {
                horaReserva,
                fechaReserva,
                numeroCancha
            }
        });

        if (reservaExistente) {
            return res.status(400).json({
                message: 'Reservation already exists for this court at this date and time'
            });
        }

        // Crear la reserva
        const reserva = await Reservas.create({
            horaReserva,
            fechaReserva,
            numeroCancha,
            usuarioId
        });

        // Obtener la reserva con los datos del usuario
        const reservaCompleta = await Reservas.findByPk(reserva.id, {
            include: [{
                model: Usuario,
                attributes: ['id', 'userName', 'email']
            }]
        });

        res.status(201).json({
            message: 'Reservation created successfully',
            reserva: reservaCompleta
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server error',
            error: error.message
        });
    }
};

module.exports.getAllReservas = async (_, res) => {
    try {
        const reservas = await Reservas.findAll({
            include: [{
                model: Usuario,
                attributes: ['id', 'userName', 'email']
            }],
            order: [['fechaReserva', 'ASC'], ['horaReserva', 'ASC']]
        });

        res.json(reservas);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener las reservas',
            error: error.message
        });
    }
};

module.exports.getReservabyId = async (req, res) => {
    try {
        const { id } = req.params;

        const reserva = await Reservas.findByPk(id, {
            include: [{
                model: Usuario,
                attributes: ['id', 'userName', 'email']
            }]
        });

        if (!reserva) {
            return res.status(404).json({
                message: 'Reserva no encontrada'
            });
        }

        res.json(reserva);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener la reserva',
            error: error.message
        });
    }
};

module.exports.updateReserva = async (req, res) => {
    try {
        const { id } = req.params;
        const { horaReserva, fechaReserva, numeroCancha } = req.body;

        const reserva = await Reservas.findByPk(id);

        if (!reserva) {
            return res.status(404).json({
                message: 'Reserva no encontrada'
            });
        }

        // Verificar si el usuario es el dueño de la reserva
        if (reserva.usuarioId !== req.user.id) {
            return res.status(403).json({
                message: 'No tienes permisos para modificar esta reserva'
            });
        }

        // Si se están cambiando fecha, hora o cancha, verificar disponibilidad
        if (horaReserva || fechaReserva || numeroCancha) {
            const nuevaHora = horaReserva || reserva.horaReserva;
            const nuevaFecha = fechaReserva || reserva.fechaReserva;
            const nuevaCancha = numeroCancha || reserva.numeroCancha;

            // Verificar si ya existe otra reserva (que no sea la actual) en esa fecha, hora y cancha
            const reservaExistente = await Reservas.findOne({
                where: {
                    horaReserva: nuevaHora,
                    fechaReserva: nuevaFecha,
                    numeroCancha: nuevaCancha,
                    id: { [require('sequelize').Op.ne]: id } // Excluir la reserva actual
                }
            });

            if (reservaExistente) {
                return res.status(400).json({
                    message: 'Ya existe una reserva para esa cancha en esa fecha y hora'
                });
            }
        }

        // Preparar datos para actualizar
        const datosActualizar = {};
        if (horaReserva) datosActualizar.horaReserva = horaReserva;
        if (fechaReserva) datosActualizar.fechaReserva = fechaReserva;
        if (numeroCancha) datosActualizar.numeroCancha = numeroCancha;

        // Actualizar solo si hay datos para actualizar
        if (Object.keys(datosActualizar).length > 0) {
            await reserva.update(datosActualizar);
        }

        // Obtener la reserva actualizada con los datos del usuario
        const reservaActualizada = await Reservas.findByPk(id, {
            include: [{
                model: Usuario,
                attributes: ['id', 'userName', 'email']
            }]
        });

        res.json({
            message: 'Reserva actualizada correctamente',
            reserva: reservaActualizada
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error al actualizar la reserva',
            error: error.message
        });
    }
};

module.exports.deleteReserva = async (req, res) => {
    try {
        const { id } = req.params;

        const reserva = await Reservas.findByPk(id);

        if (!reserva) {
            return res.status(404).json({
                message: 'Reserva no encontrada'
            });
        }

        // Verificar si el usuario es el dueño de la reserva
        if (reserva.usuarioId !== req.user.id) {
            return res.status(403).json({
                message: 'No tienes permisos para eliminar esta reserva'
            });
        }

        await reserva.destroy();

        res.json({
            message: 'Reserva eliminada correctamente'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error al eliminar la reserva',
            error: error.message
        });
    }
};

// Métodos adicionales útiles
module.exports.getMisReservas = async (req, res) => {
    try {
        const usuarioId = req.user.id;

        const reservas = await Reservas.findAll({
            where: { usuarioId },
            include: [{
                model: Usuario,
                attributes: ['id', 'userName', 'email']
            }],
            order: [['fechaReserva', 'ASC'], ['horaReserva', 'ASC']]
        });

        res.json(reservas);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener las reservas del usuario',
            error: error.message
        });
    }
};

module.exports.getReservasPorFecha = async (req, res) => {
    try {
        const { fecha } = req.params;

        const reservas = await Reservas.findAll({
            where: { fechaReserva: fecha },
            include: [{
                model: Usuario,
                attributes: ['id', 'userName', 'email']
            }],
            order: [['horaReserva', 'ASC'], ['numeroCancha', 'ASC']]
        });

        res.json(reservas);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener las reservas por fecha',
            error: error.message
        });
    }
};

module.exports.getReservasPorCancha = async (req, res) => {
    try {
        const { numeroCancha } = req.params;

        const reservas = await Reservas.findAll({
            where: { numeroCancha },
            include: [{
                model: Usuario,
                attributes: ['id', 'userName', 'email']
            }],
            order: [['fechaReserva', 'ASC'], ['horaReserva', 'ASC']]
        });

        res.json(reservas);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener las reservas por cancha',
            error: error.message
        });
    }
};
