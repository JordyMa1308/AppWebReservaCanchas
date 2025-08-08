require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 8000;

// Importar configuración de base de datos
const sequelize = require('./config/sequelize.config.js'); 

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ruta raíz para verificar que el servidor funciona
// Importar y configurar rutas
const usuarioRoutes = require('./routes/usuario.routes');
const reservasRoutes = require('./routes/reservas.routes');
// Aplicar rutas
usuarioRoutes(app);
reservasRoutes(app);

// Manejo de errores para rutas no encontradas
app.use('*', (req, res) => {
    res.status(404).json({
        message: 'Ruta no encontrada',
        path: req.originalUrl,
        method: req.method
    });
});

// Middleware de manejo de errores globales
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(err.status || 500).json({
        message: err.message || 'Error interno del servidor',
        error: process.env.NODE_ENV === 'development' ? err.stack : 'Algo salió mal!'
    });
});

// Sincronizar base de datos y levantar servidor
setTimeout(() => {
    sequelize.sync({ force: false }).then(() => {
        console.log("✅ Base de datos sincronizada correctamente");
        app.listen(port, () => {
            console.log(`🚀 Servidor corriendo en el puerto: ${port}`);
            console.log(`📡 API disponible en: http://localhost:${port}`);
            console.log(`📋 Documentación de endpoints: http://localhost:${port}`);
            console.log(`🔧 Modo: ${process.env.NODE_ENV || 'development'}`);
        });
    }).catch((error) => {
        console.error("❌ Error al sincronizar la base de datos:", error);
        process.exit(1);
    });
}, 2000); // Esperar 2 segundos para que se cree la base de datos