import {
  FaStore,
  FaThLarge,
  FaSignInAlt,
  FaUserPlus,
  FaUserCircle,
  FaBoxOpen,
  FaSignOutAlt
} from "react-icons/fa";
import "../css/components.css";

function Encabezado({ vista, usuario, onNavegar, onCerrarSesion }) {
  // Marca con la clase "activo" el botón de la pantalla actual
  function clase(nombre, extra = "") {
    const base = vista === nombre ? "nav-boton activo" : "nav-boton";
    return extra ? `${base} ${extra}` : base;
  }

  return (
    <header className="encabezado">
      <div className="encabezado-contenido">
        <button
          type="button"
          className="logo"
          onClick={() => onNavegar("catalogo")}
          aria-label="Tienda ADSO, ir al catálogo"
        >
          <span className="logo-icono">
            <FaStore size={20} />
          </span>
          <span className="logo-texto">GYM STORE</span>
        </button>

        <nav className="nav" aria-label="Principal">
          <button
            type="button"
            className={clase("catalogo")}
            onClick={() => onNavegar("catalogo")}
            aria-current={vista === "catalogo" ? "page" : undefined}
          >
            <FaThLarge aria-hidden="true" />
            <span className="nav-texto">Catálogo</span>
          </button>

          {usuario ? (
            <>
              <button
                type="button"
                className={clase("admin")}
                onClick={() => onNavegar("admin")}
                aria-current={vista === "admin" ? "page" : undefined}
              >
                <FaBoxOpen aria-hidden="true" />
                <span className="nav-texto">Administrar</span>
              </button>

              <span className="nav-separador" aria-hidden="true" />

              <button
                type="button"
                className={clase("perfil")}
                onClick={() => onNavegar("perfil")}
                aria-current={vista === "perfil" ? "page" : undefined}
              >
                <FaUserCircle aria-hidden="true" />
                <span className="nav-texto nav-nombre">{usuario.nombre}</span>
              </button>

              <button
                type="button"
                className="nav-boton nav-boton--salir"
                onClick={onCerrarSesion}
                aria-label="Cerrar sesión"
              >
                <FaSignOutAlt aria-hidden="true" />
                <span className="nav-texto">Salir</span>
              </button>
            </>
          ) : (
            <>
              <span className="nav-separador" aria-hidden="true" />

              <button
                type="button"
                className={clase("login")}
                onClick={() => onNavegar("login")}
                aria-current={vista === "login" ? "page" : undefined}
              >
                <FaSignInAlt aria-hidden="true" />
                <span className="nav-texto">Ingresar</span>
              </button>

              <button
                type="button"
                className={clase("registro", "nav-boton--principal")}
                onClick={() => onNavegar("registro")}
                aria-current={vista === "registro" ? "page" : undefined}
              >
                <FaUserPlus aria-hidden="true" />
                <span className="nav-texto">Registrarse</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Encabezado;