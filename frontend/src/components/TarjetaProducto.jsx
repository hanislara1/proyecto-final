import { FaTag } from "react-icons/fa";
import "../css/Tarjeta.css";

function TarjetaProducto({ producto }) {
  const { nombre, precio, stock, categoria } = producto;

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