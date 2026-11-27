const express = require('express');
const router = express.Router();
const categoriasController = require('../controllers/categorias.controller');



router.get('/', categoriasController.listarCategorias);
router.get('/:id', categoriasController.obtenerCategoriaPorId);
router.post('/', categoriasController.crearCategoria);
router.put('/:id', categoriasController.actualizarCategoria);
router.delete('/:id', categoriasController.eliminarCategoria);

module.exports = router;