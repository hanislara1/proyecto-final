// Dirección base de la API. Si cambia el puerto, solo se cambia aquí
const API_URL = "http://localhost:3000/api";

// ---------- Sesión: el token y el usuario se guardan en el navegador ----------

export function guardarSesion(token, usuario) {
  localStorage.setItem("token", token);
  localStorage.setItem("usuario", JSON.stringify(usuario));
}

export function obtenerToken() {
  return localStorage.getItem("token");
}

export function obtenerUsuario() {
  const texto = localStorage.getItem("usuario");
  return texto ? JSON.parse(texto) : null;
}

export function borrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
}

// ---------- Peticiones a la API ----------

// Hace una petición y devuelve los datos de la respuesta.
// Si la API responde con un error, lanza ese error para que la pantalla lo muestre.
export async function pedir(ruta, metodo = "GET", datos = null) {
  const opciones = {
    method: metodo,
    headers: {}
  };

  // Si hay datos para enviar, van en el body como JSON
  if (datos instanceof FormData) {
    opciones.body = datos; // el navegador pone el Content-Type con su boundary
  } else if (datos) {
    opciones.headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(datos);
  }

  // Si hay sesión iniciada, se envía el token en cada petición
  const token = obtenerToken();
  if (token) {
    opciones.headers["Authorization"] = `Bearer ${token}`;
  }

  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, opciones);
  } catch {
    // fetch solo falla así cuando no hay conexión con la API
    throw new Error("No se pudo conectar con la API. Revisa que esté encendida y que tenga CORS.");
  }

  // Lee el cuerpo como JSON. Si no es JSON, usa un objeto vacío
  const contenido = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    const error = new Error(contenido.error || `Error ${respuesta.status} en la petición`);
    error.status = respuesta.status;
    throw error;
  }

  return contenido;
}