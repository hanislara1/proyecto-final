import { useState, useEffect } from "react";
import { FaFilter } from "react-icons/fa";
import { pedir } from "../api.js";
import TarjetaProducto from "../components/TarjetaProducto.jsx";
import "../css/Catalogo.css";

function Catalogo() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [filtro, setFiltro] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Se ejecuta una sola vez, cuando la pantalla aparece
  useEffect(() => {
    async function cargarDatos() {
      try {
        const listaProductos = await pedir("/productos");
        const listaCategorias = await pedir("/categorias");
        setProductos(listaProductos);
        setCategorias(listaCategorias);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }

    cargarDatos();
  }, []);

  // Productos que se muestran según la categoría elegida
  const productosVisibles =
    filtro === ""
      ? productos
      : productos.filter((producto) => {
          const elegida = categorias.find((c) => String(c.id) === filtro);
          return (
            Number(producto.categoria_id) === Number(filtro) ||
            (elegida && producto.categoria === elegida.nombre)
          );
        });


  if (cargando) {
    return <p className="aviso">Cargando productos...</p>;
  }

  if (error) {
    return <p className="alerta error">{error}</p>;
  }

  return (
    <section>
      <div className="titulo-seccion">
        <h1>Catálogo</h1>
        <label className="filtro">
          <FaFilter />
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todas las categorías</option>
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
      </div>

      {productosVisibles.length === 0 ? (
        <p className="aviso">No hay productos en esta categoría.</p>
      ) : (
        <div className="catalogo">
          {productosVisibles.map((producto) => (
            <TarjetaProducto key={producto.id} producto={producto} />
          ))}
        </div>
      )}
    </section>
  );
}

export default Catalogo;