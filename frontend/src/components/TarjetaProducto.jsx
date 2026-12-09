import { FaTag } from "react-icons/fa";
import "../css/components.css";

function TarjetaProducto({ producto }) {
  const { nombre, precio, stock, categoria, imagen } = producto;

  // Etiqueta según el stock
  let etiqueta = "Disponible";
  let claseEtiqueta = "etiqueta ok";

  if (stock === 0) {
    etiqueta = "Agotado";
    claseEtiqueta = "etiqueta out";
  } else if (stock <= 2) {
    etiqueta = "Pocas unidades";
    claseEtiqueta = "etiqueta low";
  }

  return (
    <article className="tarjeta">
      {imagen ? (
        <img
          className="tarjeta-imagen"
          src={`/imagenes/${imagen}`}
          alt={nombre}
          loading="lazy"
        />
      ) : (
        <div className="tarjeta-imagen sin-imagen">Sin imagen</div>
      )}

      <p className="tarjeta-categoria">
        <FaTag /> {categoria ?? "Sin categoría"}
      </p>

      <h3>{nombre}</h3>
      <p className="precio">${Number(precio).toLocaleString("es-CO")}</p>

      <div className="tarjeta-pie">
        <span className="tarjeta-stock">Stock: {stock}</span>
        <span className={claseEtiqueta}>{etiqueta}</span>
      </div>
    </article>
  );
}

export default TarjetaProducto;