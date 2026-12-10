const pool = require('../database');

// consultar producto con su categoría
const SELECT_PRODUCTO = `SELECT p.id_producto AS id, p.nombre, p.precio, p.stock, p.imagen,
           p.id_categoria AS categoria_id, c.nombre AS categoria
    FROM productos p
    LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
`;

async function buscarProductoPorId(id) {
        const [filas] = await pool.query(SELECT_PRODUCTO + ' WHERE p.id_producto = ?', [id]);
return filas[0]
    }

    function validarProducto(body) {
        const { nombre, precio, stock, categoria_id } = body;
        
        if (!nombre || precio === undefined || stock === undefined ) {
            return "Todos los campos son requeridos"
        }
        
if (categoria_id !== undefined && categoria_id !== null && !Number.isInteger(categoria_id)) {
        return "categoria_id debe ser un número entero o null";
    }
        return null
    }

    // listar productos con su categoría
    async function listarProductos(req, res) {
        try {
        const [productos] = await pool.query(SELECT_PRODUCTO + " ORDER BY p.id_producto");
        res.json(productos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al listar los productos" });
    }}

    // buscar producto por id
    async function buscarProducto(req, res) {
        try { const producto = await buscarProductoPorId(req.params.id);
        if (!producto) {
            return res.status(404).json({ error: "Producto no encontrado" });
        }
        res.json(producto);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al buscar el producto" });
    }}

    // crear producto
    async function crearProducto(req, res) {
        const body = leerBody(req);
        const errorValidacion = validarProducto(body);
        if (errorValidacion) {
            return res.status(400).json({ error: errorValidacion });
        }

        const { nombre, precio, stock, } = body;
        const imagen = body.imagen ?? null;
        const categoriaId = body.categoria_id ?? null;

        try {
            const [result] = await pool.query(
                "INSERT INTO productos (nombre, precio, stock, imagen, id_categoria) VALUES (?, ?, ?, ?, ?)",
                [nombre, precio, stock, imagen, categoriaId]
            );
            const productoCreado = await buscarProductoPorId(result.insertId);
            res.status(201).json(productoCreado);
        } catch (error) {
            if (error.code === "ER_NO_REFERENCED_ROW_2") {
                return res.status(400).json({ error: "La categoría especificada no existe" });
            }
            console.error(error);
            res.status(500).json({ error: "Error al crear el producto" });
        }}

function leerBody(req) {
    const b = req.body || {};
    return {
        ...b,
        precio: b.precio === undefined || b.precio === "" ? undefined : Number(b.precio),
        stock: b.stock === undefined || b.stock === "" ? undefined : Number(b.stock),
        categoria_id: b.categoria_id === undefined || b.categoria_id === "" || b.categoria_id === null
            ? null
            : Number(b.categoria_id)
    };
}

        // actualizar producto
        async function actualizarProducto(req, res) {
            const{id} = req.params;
            const body = leerBody(req);
            const errorValidacion = validarProducto(body);
            if (errorValidacion) {
                return res.status(400).json({ error: errorValidacion });
            }

            const { nombre, precio, stock } = body;
            const imagen = req.file ? req.file.filename : null;
            const categoriaId = body.categoria_id ?? null;

            try {
                const [resultado] = await pool.query(
            "UPDATE productos SET nombre = ?, precio = ?, stock = ?, imagen = COALESCE(?, imagen), id_categoria = ? WHERE id_producto = ?",
        [nombre, precio, stock, imagen, categoriaId, id]
                );
                if (resultado.affectedRows === 0) {
                    return res.status(404).json({ error: "Producto no encontrado" });
                }
                const producto = await buscarProductoPorId(id);
                res.json(producto);
            } catch (error) {
                if (error.code === "ER_NO_REFERENCED_ROW_2") {
                    return res.status(400).json({ error: "La categoría especificada no existe" });
                }
                console.error(error);
                res.status(500).json({ error: "Error al actualizar el producto" });
            }
        }
    // eliminar producto
    async function eliminarProducto(req, res) {
        try { const [resultado] = await pool.query
            ("DELETE FROM productos WHERE id_producto = ?", [req.params.id]);
            if (resultado.affectedRows === 0) {
                return res.status(404).json({ error: "Producto no encontrado" });
            }
            res.json({ message: "Producto eliminado correctamente" });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: "Error al eliminar el producto" });
        }
    }
        module.exports = {
            listarProductos,
            buscarProducto,
            crearProducto,
            actualizarProducto,
            eliminarProducto
        }
