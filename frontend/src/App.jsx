import { useState } from "react";
import Encabezado from "./components/Encabezado.jsx";
import { obtenerUsuario, borrarSesion } from "./api.js";
import Catalogo from "./pages/Catalogo.jsx";
import Login from "./pages/login.jsx";
import Registro from "./pages/registro.jsx";
import Admin from "./pages/admin.jsx";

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
        {vista === "login" && <Login aviso={aviso} onLogin={iniciarSesion} onIrARegistro={() => navegar("registro")} />}
        {vista === "registro" && <Registro onIrALogin={() => navegar("login")} />}
        {vista === "perfil" && <p>Aquí irá el perfil</p>}
        {vista === "admin" && <Admin onSesionVencida={sesionVencida} />}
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