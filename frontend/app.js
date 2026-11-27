// ===== 1. DATOS: lista de productos (puedes agregar más aquí) =====
const productos = [
  {
    id: 1,
    nombre: "Mancuernas 10 kg (par)",
    categoria: "Mancuernas",
    precio: 120000,
    emoji: "🏋️",
    color: "#dfe6ff"
  },
  {
    id: 2,
    nombre: "Mancuernas ajustables 24 kg",
    categoria: "Mancuernas",
    precio: 380000,
    emoji: "💪",
    color: "#ffe3d6"
  },
  {
    id: 3,
    nombre: "Kettlebell 12 kg",
    categoria: "Mancuernas",
    precio: 140000,
    emoji: "🔔",
    color: "#e4f5e1"
  },
  {
    id: 4,
    nombre: "Set 5 ligas de resistencia",
    categoria: "Ligas",
    precio: 55000,
    emoji: "🎽",
    color: "#fff3c4"
  },
  {
    id: 5,
    nombre: "Banda elástica con manijas",
    categoria: "Ligas",
    precio: 38000,
    emoji: "➰",
    color: "#f3dcff"
  },
  {
    id: 6,
    nombre: "Camiseta deportiva dry-fit",
    categoria: "Ropa",
    precio: 65000,
    emoji: "👕",
    color: "#dff3f7"
  },
  {
    id: 7,
    nombre: "Leggings de compresión",
    categoria: "Ropa",
    precio: 89000,
    emoji: "🩳",
    color: "#ffdde6"
  },
  {
    id: 8,
    nombre: "Guantes de entrenamiento",
    categoria: "Accesorios",
    precio: 42000,
    emoji: "🧤",
    color: "#e9e9e9"
  },
  {
    id: 9,
    nombre: "Colchoneta de yoga",
    categoria: "Accesorios",
    precio: 70000,
    emoji: "🧘",
    color: "#e4f5e1"
  },
  {
    id: 10,
    nombre: "Shaker 700 ml",
    categoria: "Accesorios",
    precio: 25000,
    emoji: "🥤",
    color: "#dfe6ff"
  }
];

// ===== 2. ESTADO: lo que cambia mientras se usa la página =====
let categoriaActiva = "Todos"; // filtro seleccionado
let textoBusqueda = ""; // lo que escribe el usuario
let orden = "defecto"; // tipo de orden
// Carrito: se recupera de localStorage (memoria del navegador) o empieza vacío
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// ===== 3. ELEMENTOS del HTML (los buscamos por su id) =====
const $ = (id) => document.getElementById(id); // atajo para escribir menos
const contProductos = $("productos");
const contFiltros = $("filtros");
const listaCarrito = $("listaCarrito");

// Convierte 120000 en "$120.000" (formato pesos colombianos)
const dinero = (n) => "$" + n.toLocaleString("es-CO");

// ===== 4. FILTROS: crea un botón por categoría =====
function dibujarFiltros() {
  // new Set quita repetidos; "Todos" va de primero
  const categorias = ["Todos", ...new Set(productos.map((p) => p.categoria))];
  contFiltros.innerHTML = categorias
    .map(
      (c) =>
        `<button class="${c === categoriaActiva ? "activo" : ""}" data-cat="${c}">${c}</button>`
    )
    .join("");
}

// ===== 5. PRODUCTOS: filtra, ordena y dibuja las tarjetas =====
function dibujarProductos() {
  // filter: deja solo los que cumplan categoría Y búsqueda
  let lista = productos.filter(
    (p) =>
      (categoriaActiva === "Todos" || p.categoria === categoriaActiva) &&
      p.nombre.toLowerCase().includes(textoBusqueda)
  );

  // sort: ordena por precio si el usuario lo pidió
  if (orden === "menor") lista.sort((a, b) => a.precio - b.precio);
  if (orden === "mayor") lista.sort((a, b) => b.precio - a.precio);

  // Si no hay resultados, mostramos un mensaje útil
  if (lista.length === 0) {
    contProductos.innerHTML =
      '<p class="vacio">No encontramos productos. Prueba con otra búsqueda.</p>';
    return;
  }

  // map: convierte cada producto en HTML de tarjeta
  contProductos.innerHTML = lista
    .map(
      (p) => `
        <article class="card">
          <div class="card-img" style="background:${p.color}">${p.emoji}</div>
          <div class="card-info">
            <small>${p.categoria}</small>
            <h3>${p.nombre}</h3>
            <span class="precio">${dinero(p.precio)}</span>
            <button class="btn" data-agregar="${p.id}">Agregar al carrito</button>
          </div>
        </article>`
    )
    .join("");
}

// ===== 6. CARRITO: lógica =====
function agregar(id) {
  const existente = carrito.find((i) => i.id === id); // ¿ya está en el carrito?

  if (existente) {
    existente.cantidad++; // si sí, suma 1
  } else {
    carrito.push({ id, cantidad: 1 }); // si no, lo agrega
  }

  actualizarCarrito();
  const p = productos.find((p) => p.id === id);
  aviso(`${p.nombre} agregado`);

  // Animación de rebote en el botón del carrito
  $("btnCarrito").classList.remove("rebota");
  void $("btnCarrito").offsetWidth; // truco para reiniciar la animación
  $("btnCarrito").classList.add("rebota");
}

function cambiarCantidad(id, cambio) {
  const item = carrito.find((i) => i.id === id);
  item.cantidad += cambio;

  // Si llega a 0, se elimina del carrito
  if (item.cantidad <= 0) carrito = carrito.filter((i) => i.id !== id);

  actualizarCarrito();
}

function actualizarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito)); // guarda en el navegador

  // reduce suma todas las cantidades para el contador
  $("contador").textContent = carrito.reduce((s, i) => s + i.cantidad, 0);

  if (carrito.length === 0) {
    listaCarrito.innerHTML =
      '<p class="vacio">Tu carrito está vacío. Agrega algo para empezar.</p>';
    $("total").textContent = dinero(0);
    return;
  }

  let total = 0;
  listaCarrito.innerHTML = carrito
    .map((i) => {
      const p = productos.find((p) => p.id === i.id);
      total += p.precio * i.cantidad; // acumula el total

      return `
        <div class="item">
          <span class="emoji">${p.emoji}</span>
          <div class="datos"><strong>${p.nombre}</strong><br>${dinero(p.precio * i.cantidad)}</div>
          <div class="cantidad">
            <button data-menos="${p.id}">−</button>
            <span>${i.cantidad}</span>
            <button data-mas="${p.id}">+</button>
          </div>
        </div>`;
    })
    .join("");

  $("total").textContent = dinero(total);
}

// ===== 7. UTILIDADES: abrir/cerrar carrito y avisos =====
function abrirCarrito(abrir) {
  $("panelCarrito").classList.toggle("abierto", abrir);
  $("fondo").classList.toggle("visible", abrir);
}

let temporizador;

function aviso(texto) {
  $("toast").textContent = texto;
  $("toast").classList.add("ver");
  clearTimeout(temporizador); // evita que se cierre antes si hay varios avisos
  temporizador = setTimeout(() => $("toast").classList.remove("ver"), 2000);
}

// ===== 8. EVENTOS: qué pasa cuando el usuario hace algo =====
// Filtros (delegación: un solo "oyente" para todos los botones)
contFiltros.addEventListener("click", (e) => {
  if (!e.target.dataset.cat) return;

  categoriaActiva = e.target.dataset.cat;
  dibujarFiltros();
  dibujarProductos();
});

// Botones "Agregar al carrito"
contProductos.addEventListener("click", (e) => {
  if (e.target.dataset.agregar) agregar(Number(e.target.dataset.agregar));
});

// Botones + y − dentro del carrito
listaCarrito.addEventListener("click", (e) => {
  if (e.target.dataset.mas) cambiarCantidad(Number(e.target.dataset.mas), 1);
  if (e.target.dataset.menos) cambiarCantidad(Number(e.target.dataset.menos), -1);
});

// Buscador: se actualiza mientras escribes
$("buscador").addEventListener("input", (e) => {
  textoBusqueda = e.target.value.toLowerCase();
  dibujarProductos();
});

$("orden").addEventListener("change", (e) => {
  orden = e.target.value;
  dibujarProductos();
});

$("btnCarrito").addEventListener("click", () => abrirCarrito(true));
$("cerrar").addEventListener("click", () => abrirCarrito(false));
$("fondo").addEventListener("click", () => abrirCarrito(false));
$("btnVaciar").addEventListener("click", () => {
  carrito = [];
  actualizarCarrito();
});

$("btnPagar").addEventListener("click", () => {
  if (carrito.length === 0) return aviso("Agrega productos antes de pagar");

  aviso("¡Gracias por tu compra! (demo)");
  carrito = [];
  actualizarCarrito();
  abrirCarrito(false);
});

// ===== 9. INICIO: se ejecuta al cargar la página =====
dibujarFiltros();
dibujarProductos();
actualizarCarrito();
