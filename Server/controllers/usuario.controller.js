const Usuario = require('../models/usuario.model');
require('dotenv').config();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign(
        { id },                     // Payload: el contenido que irá dentro del token
        process.env.JWT_SECRET,    // Clave secreta para firmar el token (debe estar en variables de entorno)
        { expiresIn: '30d' }       // Opciones: el token expirará en 30 días
    );
};

module.exports.createUsuario = async (request, response) => {
  const { userName, email, password } = request.body;

  if (!userName || !email || !password) {
    return response.status(400).json({ message: 'Missing fields, all are mandatory!' });
  }

  try {
    // Buscar si ya existe un usuario con ese email
    const userFound = await Usuario.findOne({ where: { email } });

    if (userFound) {
      return response.status(400).json({ message: 'User already exists' });
    }

    // Verificar si el userName ya existe
    const userNameExiste = await Usuario.findOne({ where: { userName } });
    if (userNameExiste) {
        return response.status(400).json({ message: 'Username already exists' });
    }

    // Encriptar contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Crear el nuevo usuario
    const newUser = await Usuario.create({
      userName,
      email,
      password: hashedPassword
    });

    // Responder con éxito
    return response.status(201).json({
      _id: newUser.id,
      userName: newUser.userName,
      email: newUser.email,
      token: generateToken(newUser.id)
    });

  } catch (error) {
    return response.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports.getAllUsuarios = async (_, res) => {
    try {
        const usuarios = await Usuario.findAll({
            attributes: { exclude: ['password'] } // No incluir la contraseña
        });
        res.json(usuarios);
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener los usuarios' });
    }
}

module.exports.getUsuariobyId = async (req, res) => {
    try{
        const usuario = await Usuario.findOne({
            where: {
                id: req.params.id
            },
            attributes: { exclude: ['password'] } // No incluir la contraseña
        });
        if (usuario) {
            res.json(usuario);
        } else {
            res.status(404).json({ message: 'Usuario no encontrado' });
        }
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener el usuario' });
    }
}

module.exports.updateUsuario = async (req, res) => {
    try {
        const { userName, email, password } = req.body;
        const { id } = req.params;

        // Verificar que el usuario existe
        const usuario = await Usuario.findByPk(id);
        if (!usuario) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        // Preparar datos para actualizar
        const datosActualizar = {};
        
        // Verificar si el nuevo email ya existe (si se está cambiando)
        if (email && email !== usuario.email) {
            const emailExiste = await Usuario.findOne({ where: { email } });
            if (emailExiste) {
                return res.status(400).json({ message: 'El email ya está en uso' });
            }
            datosActualizar.email = email;
        }

        // Verificar si el nuevo userName ya existe (si se está cambiando)
        if (userName && userName !== usuario.userName) {
            const userNameExiste = await Usuario.findOne({ where: { userName } });
            if (userNameExiste) {
                return res.status(400).json({ message: 'El nombre de usuario ya está en uso' });
            }
            datosActualizar.userName = userName;
        }

        // Si se proporciona nueva contraseña, encriptarla
        if (password) {
            const salt = await bcrypt.genSalt(10);
            datosActualizar.password = await bcrypt.hash(password, salt);
        }

        // Actualizar solo si hay datos para actualizar
        if (Object.keys(datosActualizar).length > 0) {
            await usuario.update(datosActualizar);
        }

        // Obtener el usuario actualizado sin la contraseña
        const updatedUsuario = await Usuario.findByPk(id, {
            attributes: { exclude: ['password'] }
        });
        
        res.status(200).json(updatedUsuario);
    } catch (err) {
        res.status(500).json({ message: 'Error al actualizar el usuario', error: err.message });
    }
}

module.exports.deleteUsuario = async (req, res) => {
    try {
        const deleted = await Usuario.destroy({
            where: { id: req.params.id }
        });
        if (deleted) {
            res.status(200).json({ message: 'Usuario eliminado correctamente' });
        } else {
            res.status(404).json({ message: 'Usuario no encontrado' });
        }
    } catch (err) {
        res.status(500).json({ message: 'Error al eliminar el usuario' });
    }
}

module.exports.loginUsuario = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const userFound = await Usuario.findOne({ where: { email } });

        if (userFound && (await bcrypt.compare(password, userFound.password))) {
            res.json({
                message: 'Login User',
                _id: userFound.id,
                email: userFound.email,
                userName: userFound.userName,
                token: generateToken(userFound.id)
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Función para obtener el perfil del usuario autenticado
module.exports.getProfile = async (req, res) => {
    try {
        const user = await Usuario.findByPk(req.user.id, {
            attributes: { exclude: ['password'] }
        });
        
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'Usuario no encontrado' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error del servidor', error: error.message });
    }
};
