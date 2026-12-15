
// AMIGO SECRETO - Conexión con Google Sheets
const API_URL = "https://script.google.com/macros/s/AKfycbxFTHy-av66O4kvtT1JUKeZjhgFvhrSWuROmpDjxQy2olmiccmxBDMHGpl-5Yn8q5EZSA/exec";

const form = document.getElementById("participantForm");
const formMessage = document.getElementById("formMessage");

let participants = [];

const labels = {
  signo: "Signo zodiacal",
  comida: "Comida favorita",
  postre: "Postre o dulce favorito",
  bebida: "Bebida favorita",
  colores: "Colores favoritos",
  musica: "Género musical favorito",
  grupo: "Grupo o agrupación musical favorita",
  navidad: "Personaje navideño favorito",
  dibujo: "Dibujo animado o personaje favorito",
  animal: "Mascota o animal favorito",
  aroma: "Aroma favorito",
  pasatiempo: "Pasatiempo favorito",
  equipo: "Equipo deportivo favorito",
  coleccionas: "¿Qué cosas coleccionas?",
  accesorios: "¿Qué accesorios te gustan?",
  tipoRegalo: "Tipo de regalo preferido",
  deseos: "Tres cosas que te gustaría recibir",
  noDeseados: "¿Qué no te gustaría recibir?"
};

function apiReady() {
  if (!API_URL || API_URL.includes("PEGA_AQUI")) {
    alert("Configura la URL de Google Apps Script.");
    return false;
  }
  return true;
}

// Consultar Google Apps Script mediante JSONP
function jsonp(params) {
  return new Promise((resolve, reject) => {
    const callback = "cb_" + Math.random().toString(36).slice(2);
    const script = document.createElement("script");

    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error("La consulta tardó demasiado."));
    }, 15000);

    function cleanup() {
      clearTimeout(timeout);
      delete window[callback];
      script.remove();
    }

    window[callback] = data => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error("No se pudo conectar con Google Sheets."));
    };

    const query = new URLSearchParams({
      ...params,
      callback
    });

    script.src = API_URL + "?" + query.toString();
    document.body.appendChild(script);
  });
}

// Cambiar entre las dos pestañas
function switchView(viewId) {
  document.querySelectorAll(".tab").forEach(button => {
    button.classList.toggle("active", button.dataset.view === viewId);
  });

  document.getElementById("formView").classList.toggle(
    "hidden",
    viewId !== "formView"
  );

  document.getElementById("adminView").classList.toggle(
    "hidden",
    viewId !== "adminView"
  );

  if (viewId === "adminView") {
    cargarAdministrador();
  }
}

document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => {
    switchView(button.dataset.view);
  });
});

// Guardar o actualizar ficha
form.addEventListener("submit", async event => {
  event.preventDefault();

  if (!apiReady()) return;

  const data = Object.fromEntries(new FormData(form).entries());

  // Eliminar cualquier campo PIN que aún exista en el HTML
  delete data.pin;

  // Recopilar opciones de tipo de regalo
  data.tipoRegalo = [
    ...form.querySelectorAll('input[name="tipoRegalo"]:checked')
  ].map(input => input.value).join(", ");

  const nombre = (data.nombre || "").trim();

  if (!nombre) {
    formMessage.textContent = "Por favor, escribe tu nombre.";
    formMessage.className = "message error";
    return;
  }

  const payload = {
    action: "save",
    nombre: nombre,
    respuestas: { ...data }
  };

  delete payload.respuestas.nombre;

  formMessage.textContent = "Guardando tu ficha...";
  formMessage.className = "message";

  try {
    await fetch(API_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload)
    });

    // Comprobar que la ficha se encuentre registrada
    const verify = await jsonp({
      action: "check",
      nombre: nombre
    });

    if (verify.ok) {
      formMessage.textContent =
        "¡Tu ficha quedó guardada correctamente! 🎁";

      formMessage.className = "message";

      form.reset();
    } else {
      throw new Error(
        verify.error || "No se pudo confirmar el registro."
      );
    }

  } catch (error) {
    formMessage.textContent =
      error.message || "Ocurrió un problema al guardar.";

    formMessage.className = "message error";
  }
});

// Mostrar mensajes
function showMessage(id, message, error = false) {
  const element = document.getElementById(id);

  if (!element) return;

  element.textContent = message;
  element.className = "message" + (error ? " error" : "");
}

// Cargar lista de participantes
async function cargarAdministrador() {
  if (!apiReady()) return;

  showMessage("adminMessage", "Cargando participantes...");

  try {
    const result = await jsonp({
      action: "admin"
    });

    if (!result.ok) {
      throw new Error(
        result.error || "No se pudieron cargar los participantes."
      );
    }

    participants = result.participantes || [];

    // Ocultar elementos de inicio de sesión antiguos
    const loginBox = document.getElementById("loginBox");
    const dashboard = document.getElementById("dashboard");

    if (loginBox) loginBox.classList.add("hidden");
    if (dashboard) dashboard.classList.remove("hidden");

    // Ocultar botón de cerrar sesión antiguo
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) logoutBtn.classList.add("hidden");

    renderParticipants();

    showMessage("adminMessage", "");

  } catch (error) {
    showMessage(
      "adminMessage",
      error.message || "No se pudieron cargar los participantes.",
      true
    );
  }
}

// Mostrar participantes registrados
function renderParticipants() {
  const searchInput = document.getElementById("searchName");

  const query = searchInput
    ? searchInput.value.trim().toLocaleLowerCase("es")
    : "";

  const filtered = participants.filter(participant =>
    participant.nombre.toLocaleLowerCase("es").includes(query)
  );

  const count = document.getElementById("participantCount");

  if (count) {
    count.textContent =
      `${participants.length} ficha(s) registrada(s)`;
  }

  const list = document.getElementById("participantList");

  if (!list) return;

  list.replaceChildren();

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "muted";

    empty.textContent = participants.length
      ? "No hay participantes que coincidan con la búsqueda."
      : "Todavía no hay participantes registrados.";

    list.append(empty);
    return;
  }

  filtered.forEach(participant => {
    const button = document.createElement("button");

    button.className = "person-btn";
    button.type = "button";

    const name = document.createElement("span");
    name.textContent = participant.nombre;

    const action = document.createElement("span");
    action.textContent = "Ver respuestas →";

    button.append(name, action);

    button.addEventListener("click", () => {
      showAnswers(participant);
    });

    list.append(button);
  });
}

// Buscar por nombre
const searchInput = document.getElementById("searchName");

if (searchInput) {
  searchInput.addEventListener("input", renderParticipants);
}

// Actualizar lista
const refreshBtn = document.getElementById("refreshBtn");

if (refreshBtn) {
  refreshBtn.addEventListener("click", cargarAdministrador);
}

// Mostrar respuestas de la persona seleccionada
function showAnswers(participant) {
  document.getElementById("answerName").textContent =
    participant.nombre;

  const target = document.getElementById("answers");

  target.replaceChildren();

  Object.entries(labels).forEach(([key, label]) => {
    const item = document.createElement("div");
    item.className = "answer-item";

    const strong = document.createElement("strong");
    strong.textContent = label;

    const value = document.createElement("span");

    value.textContent =
      participant.respuestas &&
      participant.respuestas[key]
        ? participant.respuestas[key]
        : "No especificado";

    item.append(strong, value);
    target.append(item);
  });

  const answerCard = document.getElementById("answerCard");

  answerCard.classList.remove("hidden");

  answerCard.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// Cerrar ficha de respuestas
const closeAnswer = document.getElementById("closeAnswer");

if (closeAnswer) {
  closeAnswer.addEventListener("click", () => {
    document.getElementById("answerCard").classList.add("hidden");
  });
}
