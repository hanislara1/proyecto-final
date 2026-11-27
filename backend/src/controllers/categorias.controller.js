const pool = require('../database');


// Listar todas las categorías
async function listarCategorias(req, res) {
    
    try {
        const [categorias] = await pool.query("SELECT * FROM categorias ORDER BY id_categoria");
        res.json(categorias);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error : "Error al listar las categorías" });
    }
}


// Obtener una categoría por su ID
async function obtenerCategoriaPorId(req, res) {
    try {
    const [filas] = await pool.query("SELECT * FROM categorias WHERE id_categoria = ?", 
        [req.params.id]);
if (!filas[0]) {
        return res.status(404).json({ error: "Categoría no encontrada" });
    }

    res.json(filas[0]);
}catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al obtener la categoría" });
    }
}

// Crear una nueva categoría
async function crearCategoria(req, res) {
    const { nombre } = req.body || {};

    if (typeof nombre !== 'string' || nombre.trim() === "") {
        return res.status(400).json({ error: "El nombre es obligatorio" });
    }

    try {
        const [resultado] = await pool.query("INSERT INTO categorias (nombre) VALUES (?)", [nombre.trim()]);
        res.status(201).json({ id: resultado.insertId, nombre: nombre.trim() });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({ error: "Ya existe una categoría con ese nombre" });
        }
        console.error(error);
        res.status(500).json({ error: "Error al crear la categoría" });
    }
}

// cambiar el nombre de una categoría existente
async function actualizarCategoria(req, res) {
    const { nombre } = req.body || {};
    const { id } = req.params;

    if (typeof nombre !== 'string' || nombre.trim() === "") {
        return res.status(400).json({ error: "El nombre es obligatorio" });
    }
    try {
        const [resultado] = await pool.query("UPDATE categorias SET nombre = ? WHERE id_categoria = ?", [nombre.trim(), id]);
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "Categoría no encontrada" });
        }
        const [filas] = await pool.query("SELECT * FROM categorias WHERE id_categoria = ?", [id]);
        res.json(filas[0]);
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ error: "Ya existe una categoría con ese nombre" });
        }
        console.error(error);
        res.status(500).json({ error: "Error al actualizar la categoría" });
    }  
}

// Eliminar una categoría por su ID

async function eliminarCategoria(req, res) {
    try {
        const [resultado] = await pool.query
        ("DELETE FROM categorias WHERE id_categoria = ?", [req.params.id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: "Categoría no encontrada" });
        }
        res.json({ message: "Categoría eliminada correctamente" });
    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(400).json({ error: "No se puede eliminar la categoría porque está asociada a productos" });
        }
        console.error(error);
        res.status(500).json({ error: "Error al eliminar la categoría" });
    }
}

module.exports = {
    listarCategorias,
    obtenerCategoriaPorId,
    crearCategoria,
    actualizarCategoria,
    eliminarCategoria
};