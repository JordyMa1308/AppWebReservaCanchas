const { Sequelize } = require('sequelize');
const username = 'root';
const password = 'root';
const bdd_name = 'CanchasDB';
const hostName = 'localhost';

// Función para crear la base de datos
const createDatabaseIfNotExists = async () => {
    const initialSequelize = new Sequelize(`mysql://${username}:${password}@${hostName}`);
    
    try {
        await initialSequelize.query(`CREATE DATABASE IF NOT EXISTS \`${bdd_name}\`;`);
        console.log("✅ Base de datos creada o ya existía");
        await initialSequelize.close();
        return true;
    } catch (error) {
        console.error("❌ Error al crear la base de datos:", error);
        await initialSequelize.close();
        throw error;
    }
};

// Crear conexión principal con la base de datos específica
const sequelize = new Sequelize(bdd_name, username, password, {
    host: hostName,
    dialect: 'mysql',
    logging: false, // Desactivar logs de SQL
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    }
});

// Función para inicializar todo
const initializeDatabase = async () => {
    try {
        await createDatabaseIfNotExists();
        await sequelize.authenticate();
        console.log("✅ Conexión a la base de datos establecida correctamente");
    } catch (error) {
        console.error("❌ Error al inicializar la base de datos:", error);
        process.exit(1);
    }
};

// Ejecutar inicialización
initializeDatabase();

module.exports = sequelize;