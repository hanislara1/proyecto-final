const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../database");

const SALT_ROUNDS = 10;
const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// crear un nuevo usuario
async function registro(req, res) {
    const { nombre, correo, password } = req.body || {};

// Validar que se proporcionen todos los campos requeridos
if (typeof nombre !== "string" || typeof correo !== "string" || typeof password !== "string") 
    return res.status(400).json({ error: "Todos los campos son obligatorios" });


const nombreLimpio = nombre.trim();
const correoLimpio = correo.trim().toLowerCase();

if(nombreLimpio.length < 2) {
    return res.status(400).json({ error: "El nombre debe tener al menos 2 caracteres" });
}
if(!FORMATO_CORREO.test(correoLimpio)) {
    return res.status(400).json({ error: "El correo electrónico no tiene un formato válido" });
}
if(password.length < 8 || password.length > 20) {
    return res.status(400).json({ error: "La contraseña debe tener al menos 8 caracteres" });
}
if(!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return res.status(400).json({ error: "La contraseña debe contener al menos una letra y un número" });
}

// verificar si el correo no está registrado
try{ const [existente] = await pool.query("SELECT * FROM usuarios WHERE correo = ?",
[correoLimpio]);
if (existente.length > 0) {
    return res.status(409).json({ error: "El correo electrónico ya está registrado" });
}
// calcular el hash de la contraseña
const hashPassword = await bcrypt.hash(password, SALT_ROUNDS);

// guardar el usuario con hash
const [resultado] = await pool.query("INSERT INTO usuarios (nombre, correo, password_hash) VALUES (?, ?, ?)", 
    [nombreLimpio, correoLimpio, hashPassword]);

// responder sin el hash: solo los datos publicos del usuario
const [filas] = await pool.query("SELECT id, nombre, correo FROM usuarios WHERE id = ?", [resultado.insertId]);
res.status(201).json(filas[0]);
} catch (error){
    if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ error: "El correo electrónico ya está registrado" });
    }
    console.error(error);
    res.status(500).json({ error: "Error al crear usuario" });
}
}

// verificar un usuario y generar un token JWT
async function login(req, res) {
    const { correo, password } = req.body || {};

    if (typeof correo !== "string" || typeof password !== "string" || !correo.trim() || !password) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    try {
        const [filas] = await pool.query("SELECT id, nombre, correo, password_hash FROM usuarios WHERE correo = ?", 
            [correo.trim().toLowerCase()]);
const usuario = filas[0];
if (!usuario) {
            return res.status(401).json({ error: "Correo o contraseña incorrectos" });
        }
const coincide = await bcrypt.compare(password, usuario.password_hash);
        if (!coincide) {
            return res.status(401).json({ error: "Correo o contraseña incorrectos" });
        } 
// Crear el token
    const token = jwt.sign(
            { id: usuario.id, nombre: usuario.nombre },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
        );

        // 4. Responder el token y los datos públicos del usuario (sin el hash)
        res.json({
            token,
            usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al iniciar sesión" });
    }
}

// perfil ruta protegida, solo accesible con token válido
async function perfil(req, res) {
    try {
        //req usuario contiene los datos del token decodificado gracias al middleware
        const [filas] = await pool.query("SELECT id, nombre, correo FROM usuarios WHERE id = ?", 
            [req.usuario.id]);
        if (!filas[0]) {
            return res.status(404).json({ error: "Usuario no encontrado" });
        }
        res.json(filas[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al obtener perfil" });
    }
}

module.exports = {registro, login, perfil};
