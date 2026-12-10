import { useState } from "react";
import { FaSignInAlt } from "react-icons/fa";
import { pedir, guardarSesion } from "../api.js";
import "../css/pages.css";

function Login({ aviso, onLogin, onIrARegistro }) {
  // Un estado por cada campo del formulario
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault(); // evita que el navegador recargue la página
    setError("");
    setEnviando(true);

    try {
      const respuesta = await pedir("/auth/login", "POST", { correo, password });
      guardarSesion(respuesta.token, respuesta.usuario);
      onLogin(respuesta.usuario);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="panel">
      <h1><FaSignInAlt /> Iniciar sesión</h1>

      {aviso && <p className="alerta info">{aviso}</p>}

      <form className="formulario" onSubmit={enviar}>
        <label>
          Correo
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && <p className="alerta error">{error}</p>}

        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <p className="cambio">
        ¿No tienes cuenta?{" "}
        <button type="button" className="enlace" onClick={onIrARegistro}>
          Regístrate
        </button>
      </p>
    </section>
  );
}

export default Login;