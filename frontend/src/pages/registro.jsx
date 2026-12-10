import { useState } from "react";
import { FaUserPlus } from "react-icons/fa";
import { pedir } from "../api.js";
import "../css/pages.css";

function Registro({ onIrALogin }) {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [creado, setCreado] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    setError("");

    try {
      await pedir("/auth/registro", "POST", { nombre, correo, password });
      setCreado(true);
    } catch (err) {
      setError(err.message);
    }
  }

  // Cuando la cuenta ya se creó, se muestra un mensaje en lugar del formulario
  if (creado) {
    return (
      <section className="panel">
        <h1><FaUserPlus /> Cuenta creada</h1>
        <p className="alerta ok">Tu cuenta quedó registrada. Ya puedes iniciar sesión.</p>
        <button className="boton" onClick={onIrALogin}>Ir a iniciar sesión</button>
      </section>
    );
  }

  return (
    <section className="panel">
      <h1><FaUserPlus /> Crear cuenta</h1>

      <form className="formulario" onSubmit={enviar}>
        <label>
          Nombre
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        </label>

        <label>
          Correo
          <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <small>Mínimo 8 caracteres, con al menos una letra y un número.</small>
        </label>

        {error && <p className="alerta error">{error}</p>}

        <button type="submit" className="boton">Registrarme</button>
      </form>

      <p className="cambio">
        ¿Ya tienes cuenta?{" "}
        <button type="button" className="enlace" onClick={onIrALogin}>
          Inicia sesión
        </button>
      </p>
    </section>
  );
}

export default Registro;