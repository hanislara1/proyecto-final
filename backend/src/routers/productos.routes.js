const express = require("express");
const{
    listarProductos,
    buscarProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require("../controllers/productos.controller");

const router = express.Router();

router.get("/", listarProductos);
router.get("/:id", buscarProducto);
router.post("/", crearProducto);
router.put("/:id", actualizarProducto);
router.delete("/:id", eliminarProducto);   

module.exports = router;