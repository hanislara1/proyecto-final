const jwt = require('jsonwebtoken');

// Middleware para verificar el token JWT
function verificarToken(req, res, next) {
    const encabezado = req.headers.authorization;
    if (!encabezado) {
        return res.status(401).json({ error: 'Token no proporcionado' });
    }

// separar la palabra "Bearer" del token
const [tipo, token] = encabezado.split(' ');
if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Token inválido' });
    }

    try {
        // verificar el token usando la clave secreta
        const datos = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    
        // // 4. Guardar los datos del token para que el controlador sepa quién hace la petición
        req.usuario = datos;
        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ error: "Token expirado" });
        }
        return res.status(401).json({ error: "Token inválido" });
    }
}

module.exports = { verificarToken };