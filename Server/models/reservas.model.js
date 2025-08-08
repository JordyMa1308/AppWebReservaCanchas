const {DataTypes} = require('sequelize');
const sequelize = require('../config/sequelize.config.js'); // Corregido el path
const Usuario = require('./usuario.model.js'); // Importar el modelo Usuario
const Reservas = sequelize.define('Reservas', {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        validate: {
            notNull: { msg: "El id es obligatorio" }
        }
    },
    horaReserva: {
        type: DataTypes.TIME,
        allowNull: false,
        validate: {
            notNull: { msg: "La hora de reserva es obligatoria" }
        }
    },
    fechaReserva: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
            notNull: { msg: "La fecha de reserva es obligatoria" }
        }
    },
    numeroCancha: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            notNull: { msg: "El número de cancha es obligatorio" }
        }
    },
    usuarioId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Usuario, // Nombre de la tabla referenciada
            key: 'id'
        },
        validate: {
            notNull: { msg: "El ID del usuario es obligatorio" }
        }
    }
}, {
    timestamps: false
});
Reservas.belongsTo(Usuario, { foreignKey: 'usuarioId' }); // Establecer la relación con Usuario


module.exports = Reservas;