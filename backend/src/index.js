// Carga las variables del archivo .env en process.env.
// Va primero, antes que cualquier código que las necesite.
require("dotenv").config({ quiet: true });

// Sin clave secreta no se pueden firmar ni verificar tokens: detenemos el servidor
if (!process.env.JWT_SECRET) {
    console.error("Falta JWT_SECRET en el archivo .env");
    process.exit(1);
}

const express = require("express");
const productosRouter = require("./routers/productos.routes");
const categoriasRouter = require("./routers/categorias.routes");
const authRouter = require("./routers/auth.routes");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Configuración de CORS para permitir solicitudes desde el frontend
app.use(cors());

app.use(express.json());

app.get ("/", (req, res) => {
    res.json({ message: "Bienvenido a la API de la tienda de gym" });
});

app.use("/api/productos", productosRouter);
app.use("/api/categorias", categoriasRouter);
app.use("/api/auth", authRouter);




app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});