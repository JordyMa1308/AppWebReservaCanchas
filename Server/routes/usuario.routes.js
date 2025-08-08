const UsuarioController = require('../controllers/usuario.controller');
const { protect } = require('../middleware/auth.middleware');

module.exports = function(app){
    // Rutas públicas
    app.post("/api/usuarios", UsuarioController.createUsuario);
    app.post("/api/usuarios/login", UsuarioController.loginUsuario);
    
    // Rutas protegidas
    app.get("/api/usuarios", protect, UsuarioController.getAllUsuarios);
    app.get("/api/usuarios/perfil", protect, UsuarioController.getProfile);
    app.get("/api/usuarios/:id", protect, UsuarioController.getUsuariobyId);
    app.put("/api/usuarios/:id", protect, UsuarioController.updateUsuario);
    app.delete("/api/usuarios/:id", protect, UsuarioController.deleteUsuario);
};
