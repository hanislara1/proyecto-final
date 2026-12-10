const express = require("express");
const{
    listarProductos,
    buscarProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require("../controllers/productos.controller");
const { verificarToken } = require("../middlewares/auth.middleware");
const {subirImagen} = require("../middlewares/imagen.middleware");

const router = express.Router();

router.get("/", listarProductos);
router.get("/:id", buscarProducto);

// Rutas protegidas con middleware de autenticación

router.post("/", verificarToken, subirImagen, crearProducto);
router.put("/:id", verificarToken, subirImagen, actualizarProducto);
router.delete("/:id", verificarToken, eliminarProducto);   

module.exports = router;