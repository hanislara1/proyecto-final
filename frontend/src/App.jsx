import { useState } from "react";
import Encabezado from "./components/Encabezado.jsx";
import { obtenerUsuario, borrarSesion } from "./api.js";
import Catalogo from "./pages/Catalogo.jsx";

function App() {
  // Qué pantalla se está viendo
  const [vista, setVista] = useState("catalogo");
  // Quién inició sesión (null si nadie). Arranca con lo guardado en el navegador
  const [usuario, setUsuario] = useState(obtenerUsuario());
  // Mensaje para la pantalla de login, por ejemplo cuando el token vence
  const [aviso, setAviso] = useState("");

  function navegar(nuevaVista) {
    setAviso("");
    setVista(nuevaVista);
  }

  function iniciarSesion(datosUsuario) {
    setUsuario(datosUsuario);
    navegar("catalogo");
  }

  function cerrarSesion() {
    borrarSesion();
    setUsuario(null);
    navegar("catalogo");
  }

  function sesionVencida() {
    borrarSesion();
    setUsuario(null);
    setAviso("Tu sesión expiró. Inicia sesión de nuevo.");
    setVista("login");
  }

 return (
    <div className="app">
      <Encabezado
        vista={vista}
        usuario={usuario}
        onNavegar={navegar}
        onCerrarSesion={cerrarSesion}
      />

      <main className="contenedor">
        {vista === "catalogo" && <Catalogo />}
        {vista === "login" && <p>Aquí irá el inicio de sesión</p>}
        {vista === "registro" && <p>Aquí irá el registro</p>}
        {vista === "perfil" && <p>Aquí irá el perfil</p>}
        {vista === "admin" && <p>Aquí irá la administración</p>}
      </main>

      <footer className="pie">
        <p className="pie-derechos">
          © {new Date().getFullYear()} Gym Store. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}

export default App;