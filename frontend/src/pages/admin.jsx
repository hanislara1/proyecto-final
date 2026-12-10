import { useState, useEffect, useRef } from "react";
import { FaPlus, FaSave, FaEdit, FaTrashAlt, FaTimes, FaImage } from "react-icons/fa";
import { pedir } from "../api.js";
import "../css/pages.css";

const FORMULARIO_VACIO = { nombre: "", precio: "", stock: "", categoria_id: "" };
const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const TAMANO_MAXIMO = 2 * 1024 * 1024; // 2 MB

function Admin({ onSesionVencida }) {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [editandoId, setEditandoId] = useState(null);
  const [imagen, setImagen] = useState(null);          // archivo elegido
  const [vistaPrevia, setVistaPrevia] = useState("");  // URL para mostrarlo
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const inputImagen = useRef(null);

  async function cargarProductos() {
    const lista = await pedir("/productos");
    setProductos(lista);
  }

  useEffect(() => {
    async function cargarDatos() {
      try {
        await cargarProductos();
        const lista = await pedir("/categorias");
        setCategorias(lista);
      } catch (err) {
        setError(err.message);
      }
    }

    cargarDatos();
  }, []);

  function cambiarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario({ ...formulario, [name]: value });
  }

  // Valida el archivo y genera la vista previa
  function cambiarImagen(evento) {
    const archivo = evento.target.files[0];
    if (!archivo) return;

    if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
      setError("La imagen debe ser JPG, PNG o WEBP");
      evento.target.value = "";
      return;
    }
    if (archivo.size > TAMANO_MAXIMO) {
      setError("La imagen no puede pesar más de 2 MB");
      evento.target.value = "";
      return;
    }

    setError("");
    setImagen(archivo);
    setVistaPrevia(URL.createObjectURL(archivo));
  }

  function limpiarFormulario() {
    setFormulario(FORMULARIO_VACIO);
    setEditandoId(null);
    setImagen(null);
    setVistaPrevia("");
    if (inputImagen.current) inputImagen.current.value = "";
  }

  function manejarError(err) {
    if (err.status === 401) {
      onSesionVencida();
    } else {
      setError(err.message);
    }
  }

  async function guardar(evento) {
    evento.preventDefault();
    setMensaje("");
    setError("");

    // Con archivos se usa FormData en lugar de un objeto JSON
    const datos = new FormData();
    datos.append("nombre", formulario.nombre.trim());
    datos.append("precio", formulario.precio);
    datos.append("stock", formulario.stock);
    datos.append("categoria_id", formulario.categoria_id); // "" = sin categoría
    if (imagen) datos.append("imagen", imagen);

    try {
      if (editandoId) {
        await pedir(`/productos/${editandoId}`, "PUT", datos);
        setMensaje("Producto actualizado");
      } else {
        await pedir("/productos", "POST", datos);
        setMensaje("Producto creado");
      }
      limpiarFormulario();
      await cargarProductos();
    } catch (err) {
      manejarError(err);
    }
  }

  function editar(producto) {
    setEditandoId(producto.id);
    setFormulario({
      nombre: producto.nombre,
      precio: String(producto.precio),
      stock: String(producto.stock),
      categoria_id: producto.categoria_id === null ? "" : String(producto.categoria_id)
    });
    setImagen(null);
    setVistaPrevia(producto.imagen ? `/imagenes/${producto.imagen}` : "");
    if (inputImagen.current) inputImagen.current.value = "";
    setMensaje("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function eliminar(producto) {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"?`)) return;
    setMensaje("");
    setError("");

    try {
      await pedir(`/productos/${producto.id}`, "DELETE");
      setMensaje("Producto eliminado");
      if (editandoId === producto.id) limpiarFormulario();
      await cargarProductos();
    } catch (err) {
      manejarError(err);
    }
  }

  return (
    <section className="admin">
      <h1>Administrar productos</h1>

      <form className="panel formulario" onSubmit={guardar}>
        <h2>{editandoId ? "Editar producto" : "Nuevo producto"}</h2>

        <label>
          Nombre
          <input name="nombre" value={formulario.nombre} onChange={cambiarCampo} required />
        </label>

        <div className="fila">
          <label>
            Precio
            <input name="precio" type="number" min="0" step="any"
              value={formulario.precio} onChange={cambiarCampo} required />
          </label>
          <label>
            Stock
            <input name="stock" type="number" min="0" step="1"
              value={formulario.stock} onChange={cambiarCampo} required />
          </label>
        </div>

        <label>
          Categoría
          <select name="categoria_id" value={formulario.categoria_id} onChange={cambiarCampo}>
            <option value="">Sin categoría</option>
            {categorias.map((categoria) => {
  const idCategoria = categoria.id ?? categoria.id_categoria;
  return (
    <option key={idCategoria} value={idCategoria}>
      {categoria.nombre}
    </option>
  );
})}
          </select>
        </label>

        <div className="campo-imagen">
          <span className="campo-imagen-titulo">Imagen</span>
          <div className="campo-imagen-cuerpo">
            {vistaPrevia ? (
              <img className="vista-previa" src={vistaPrevia} alt="Vista previa" />
            ) : (
              <div className="vista-previa vacia"><FaImage /></div>
            )}
            <div>
              <input
                ref={inputImagen}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={cambiarImagen}
              />
              <small>JPG, PNG o WEBP. Máximo 2 MB.</small>
            </div>
          </div>
        </div>

        {mensaje && <p className="alerta ok">{mensaje}</p>}
        {error && <p className="alerta error">{error}</p>}

        <div className="acciones">
          <button type="submit" className="boton">
            {editandoId ? <><FaSave /> Guardar cambios</> : <><FaPlus /> Crear producto</>}
          </button>
          {editandoId && (
            <button type="button" className="boton secundario" onClick={limpiarFormulario}>
              <FaTimes /> Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="tabla-contenedor">
        <table className="tabla">
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((producto) => (
              <tr key={producto.id}>
                <td>
                  {producto.imagen ? (
                    <img className="miniatura" src={`/imagenes/${producto.imagen}`} alt={producto.nombre} />
                  ) : (
                    <div className="miniatura vacia"><FaImage /></div>
                  )}
                </td>
                <td>{producto.nombre}</td>
                <td>{producto.categoria ?? "Sin categoría"}</td>
                <td>${Number(producto.precio).toLocaleString("es-CO")}</td>
                <td>{producto.stock}</td>
                <td>
                  <div className="celda-acciones">
                    <button className="icono" title="Editar" aria-label="Editar" onClick={() => editar(producto)}>
                      <FaEdit />
                    </button>
                    <button className="icono peligro" title="Eliminar" aria-label="Eliminar" onClick={() => eliminar(producto)}>
                      <FaTrashAlt />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Admin;