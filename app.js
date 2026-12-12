/* ==========================================================================
   HUERTO DIGITAL — LÓGICA INTERACTIVA (app.js)
   Vanilla JS con persistencia en localStorage, datos precargados,
   cronómetro en vivo, Web Speech API y gráfico comparativo.
   ========================================================================== */

const STORAGE_KEY = "huerto_digital_state_v1";

/* --------------------------------------------------------------------------
   1. DATOS INICIALES PRECARGADOS (DEMOSTRACIÓN FUNCIONAL DESDE EL INICIO)
   -------------------------------------------------------------------------- */
function getInitialState() {
  const now = Date.now();
  return {
    sunMode: false,
    currentFilter: "todas",
    selectedTerrain: "arcilloso",
    tasks: [
      {
        id: "t1",
        title: "Preparar compost y airear pila central",
        zone: "Zona Compostaje",
        person1: "Elena Rojas",
        person2: "Carlos Méndez",
        status: "pendiente",
        notes: [
          { author: "Elena Rojas", text: "Falta añadir una capa de hojas secas encima.", time: "Hoy 08:40" },
          { author: "Carlos Méndez", text: "Traigo dos sacos de hojarasca esta tarde.", time: "Hoy 09:15" }
        ]
      },
      {
        id: "t2",
        title: "Instalar tutores de caña en tomateras",
        zone: "Bancal Sur",
        person1: "Sofía Paredes",
        person2: "Mateo Silva",
        status: "pendiente",
        notes: [
          { author: "Sofía Paredes", text: "Revisar amarres para no dañar los tallos principales.", time: "Ayer 17:20" }
        ]
      },
      {
        id: "t3",
        title: "Riego profundo de almácigos de albahaca",
        zone: "Invernadero",
        person1: "Lucía Gómez",
        person2: "",
        status: "realizada",
        notes: [
          { author: "Lucía Gómez", text: "Sustrato húmedo y sin presencia de plagas.", time: "Ayer 10:05" }
        ]
      },
      {
        id: "t4",
        title: "Poda sanitaria de aromáticas perennes",
        zone: "Borde Polinizadores",
        person1: "Diego Torres",
        person2: "",
        status: "pendiente",
        notes: []
      }
    ],
    tools: [
      {
        id: "h1",
        name: "Pala de Punta Acero",
        category: "Excavación y Tierra",
        inUse: true,
        user: "Carlos Méndez",
        startedAt: now - 42 * 60 * 1000 // En uso hace 42 min
      },
      {
        id: "h2",
        name: "Tijeras de Podar Bypass",
        category: "Poda y Corte",
        inUse: true,
        user: "Elena Rojas",
        startedAt: now - 19 * 60 * 1000 // En uso hace 19 min
      },
      {
        id: "h3",
        name: "Carretilla Metálica 90L",
        category: "Transporte",
        inUse: false,
        user: "",
        startedAt: null
      },
      {
        id: "h4",
        name: "Regadera de Ducha Fina 10L",
        category: "Riego",
        inUse: false,
        user: "",
        startedAt: null
      },
      {
        id: "h5",
        name: "Rastrillo Nivelador 14 Dientes",
        category: "Excavación y Tierra",
        inUse: false,
        user: "",
        startedAt: null
      },
      {
        id: "h6",
        name: "Azada de Mano Doble",
        category: "Excavación y Tierra",
        inUse: true,
        user: "Sofía Paredes",
        startedAt: now - 68 * 60 * 1000 // En uso hace 1h 08m
      }
    ],
    jornadas: [
      {
        id: "j1",
        title: "Gran Jornada de Siembra de Primavera",
        date: "2026-12-19",
        time: "08:30 - 13:00",
        description: "Trasplante de hortalizas de hoja, acolchado con paja y revisión del sistema de riego por goteo.",
        joined: false,
        attendees: ["Elena Rojas", "Carlos Méndez", "Sofía Paredes", "Lucía Gómez", "Diego Torres"]
      },
      {
        id: "j2",
        title: "Taller Práctico de Biopreparados y Compost",
        date: "2026-12-26",
        time: "09:30 - 12:00",
        description: "Preparación de purín de ortiga y volteo comunitario de composteras. Traer guantes y botella reutilizable.",
        joined: true,
        attendees: ["Mateo Silva", "Lucía Gómez", "Tú (Voluntario)"]
      },
      {
        id: "j3",
        title: "Mantenimiento de Caminos y Cercos",
        date: "2027-01-09",
        time: "08:00 - 11:30",
        description: "Nivelación de senderos principales y reparación de tutores de madera.",
        joined: false,
        attendees: ["Carlos Méndez", "Diego Torres"]
      }
    ],
    monthlyHours: [28, 34, 46, 52, 60, 48, 41, 44, 58, 64, 50, 39]
  };
}

let state = loadState();
let effortChartInstance = null;

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.warn("No se pudo leer localStorage:", e);
  }
  return getInitialState();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("No se pudo guardar en localStorage:", e);
  }
}

/* --------------------------------------------------------------------------
   BASE DE CONOCIMIENTO BOTÁNICO (MÓDULO 5)
   -------------------------------------------------------------------------- */
const PLANT_DATABASE = [
  {
    name: "Romero (Salvia rosmarinus)",
    leafColor: "verde-grisaceo",
    leafShape: "alargada",
    flower: "morada",
    height: "media",
    texture: "aromatica",
    keywords: ["romero", "aguja", "aroma", "pino", "arbusto", "morada"],
    care: {
      light: "Pleno sol (mínimo 6 horas diarias).",
      water: "Riego escaso; dejar secar completamente el sustrato entre riegos.",
      soil: "Suelo ligero, arenoso y con excelente drenaje.",
      tip: "Evita el exceso de humedad en raíces; poda puntas tras la floración."
    }
  },
  {
    name: "Albahaca (Ocimum basilicum)",
    leafColor: "verde-intenso",
    leafShape: "ancha",
    flower: "blanca",
    height: "media",
    texture: "lisa",
    keywords: ["albahaca", "brillante", "aroma", "dulce", "blanca", "tierna"],
    care: {
      light: "Sol suave o semisombra luminosa; proteger de heladas.",
      water: "Riego frecuente y moderado sin encharcar las hojas.",
      soil: "Rico en materia orgánica, suelto y ligeramente húmedo.",
      tip: "Pellizca las espigas florales apenas aparezcan para estimular hojas nuevas."
    }
  },
  {
    name: "Tomatera (Solanum lycopersicum)",
    leafColor: "verde-intenso",
    leafShape: "dentada",
    flower: "amarilla",
    height: "alta",
    texture: "vellosa",
    keywords: ["tomate", "tomatera", "peluda", "amarilla", "fruto", "rojo", "tutor"],
    care: {
      light: "Pleno sol (6 a 8 horas diarias).",
      water: "Riego regular directo a la base; evitar mojar el follaje.",
      soil: "Profundo, fértil y rico en potasio y compost maduro.",
      tip: "Coloca tutores firmes y retira los chupones axilares cada semana."
    }
  },
  {
    name: "Lavanda (Lavandula angustifolia)",
    leafColor: "verde-grisaceo",
    leafShape: "alargada",
    flower: "morada",
    height: "media",
    texture: "aromatica",
    keywords: ["lavanda", "espiga", "morada", "plateada", "polinizadores", "aroma"],
    care: {
      light: "Pleno sol y buena ventilación.",
      water: "Muy bajo; resiste bien la sequía una vez establecida.",
      soil: "Calcáreo o arenoso, muy bien drenado.",
      tip: "Atrae abejas y polinizadores; ideal en bordes del huerto."
    }
  },
  {
    name: "Caléndula (Calendula officinalis)",
    leafColor: "verde-claro",
    leafShape: "alargada",
    flower: "naranja",
    height: "baja",
    texture: "vellosa",
    keywords: ["calendula", "naranja", "amarilla", "flor", "plagas", "baja"],
    care: {
      light: "Pleno sol o semisombra ligera.",
      water: "Moderado, manteniendo humedad ligera en floración.",
      soil: "Se adapta a casi cualquier suelo bien drenado.",
      tip: "Planta trampa excelente contra pulgones y nematodos."
    }
  },
  {
    name: "Aloe Vera (Sábila)",
    leafColor: "verde-claro",
    leafShape: "carnosa",
    flower: "sin-flor",
    height: "media",
    texture: "espinosa",
    keywords: ["aloe", "sabila", "gel", "carnosa", "espina", "suculenta", "gruesa"],
    care: {
      light: "Mucha luz solar directa o filtrada.",
      water: "Muy espaciado (cada 15-20 días); muy sensible al encharcamiento.",
      soil: "Mezcla arenosa para cactus y suculentas.",
      tip: "Corta siempre las hojas externas más bajas cuando necesites su gel."
    }
  },
  {
    name: "Menta / Hierbabuena (Mentha spicata)",
    leafColor: "verde-intenso",
    leafShape: "dentada",
    flower: "morada",
    height: "baja",
    texture: "aromatica",
    keywords: ["menta", "hierbabuena", "fresca", "dentada", "invasiva", "aroma"],
    care: {
      light: "Semisombra o sol de mañana.",
      water: "Abundante y frecuente; prefiere sustrato siempre fresco.",
      soil: "Húmedo, fértil y rico en humus.",
      tip: "Cultívala en maceta o contenedor enterrado porque sus raíces se expanden rápido."
    }
  },
  {
    name: "Acelga (Beta vulgaris)",
    leafColor: "verde-intenso",
    leafShape: "ancha",
    flower: "sin-flor",
    height: "media",
    texture: "lisa",
    keywords: ["acelga", "penca", "hoja", "grande", "blanca", "comestible"],
    care: {
      light: "Sol directo o semisombra en climas muy calurosos.",
      water: "Regular para lograr pencas tiernas y jugosas.",
      soil: "Suelto, profundo y con buen aporte de nitrógeno.",
      tip: "Cosecha las hojas exteriores dejando intacto el cogollo central."
    }
  }
];

/* --------------------------------------------------------------------------
   BASE DE CONOCIMIENTO DE TERRENOS (MÓDULO 7)
   -------------------------------------------------------------------------- */
const TERRAIN_DATA = {
  arcilloso: {
    title: "Suelo Arcilloso (Pesado y Compacto)",
    care: [
      "Evita pisar los bancales cuando el suelo esté mojado para impedir la compactación.",
      "Incorpora abundante compost maduro, humus de lombriz y fibra de coco para mejorar la aireación.",
      "Aplica acolchado (mulching) permanente con paja u hojas secas para evitar que se agriete al secarse.",
      "Riega de forma pausada y espaciada, ya que retiene humedad durante varios días."
    ],
    crops: [
      { name: "Brócoli, Col y Repollo", reason: "Sus raíces vigorosas toleran suelos densos y aprovechan su alta retención de nutrientes." },
      { name: "Acelga y Espinaca", reason: "Crece con vigor en suelos frescos con buena reserva mineral." },
      { name: "Habas y Guisantes", reason: "Ayudan a descompactar el terreno y fijan nitrógeno atmosférico." },
      { name: "Calabaza y Calabacín", reason: "Sus raíces extensas prosperan bien si se aporta compost en el hoyo de siembra." }
    ]
  },
  arenoso: {
    title: "Suelo Arenoso (Drenaje Rápido y Ligero)",
    care: [
      "Aporta materia orgánica (compost, estiércol curado o bokashi) antes de cada ciclo para retener agua.",
      "Utiliza riego por goteo corto pero frecuente en lugar de riegos largos que lavan nutrientes.",
      "Cubre siempre el suelo con acolchado grueso para reducir la evaporación solar.",
      "Usa abonos verdes como trébol o alfalfa entre temporadas."
    ],
    crops: [
      { name: "Zanahoria, Rábano y Remolacha", reason: "Las raíces y bulbos crecen rectos y sin deformaciones gracias a la baja resistencia del suelo." },
      { name: "Romero, Tomillo y Lavanda", reason: "Aromáticas mediterráneas adaptadas a drenaje rápido y baja humedad." },
      { name: "Papas / Patatas", reason: "Los tubérculos se desarrollan limpios y sanos sin riesgo de pudrición." },
      { name: "Cebolla y Ajo", reason: "Requieren suelos sueltos que no retengan agua alrededor del bulbo." }
    ]
  },
  sombra: {
    title: "Mucha Sombra (Menos de 3 horas de sol directo)",
    care: [
      "Reduce la frecuencia de riego porque la evaporación es mucho menor que a pleno sol.",
      "Mantén buena separación entre plantas para mejorar la circulación de aire y prevenir hongos.",
      "Poda ramas bajas de árboles cercanos o pinta muros próximos de blanco para reflejar luz.",
      "Prioriza cultivos de hoja y raíz en lugar de cultivos de fruto grande."
    ],
    crops: [
      { name: "Lechuga, Rúcula y Canónigos", reason: "En semisombra producen hojas más tiernas y tardan más en espigarse." },
      { name: "Menta, Cilantro y Perejil", reason: "Aromáticas de hoja que agradecen la frescura y protección frente al sol fuerte." },
      { name: "Espinaca y Acelga", reason: "Excelente rendimiento fotosintético con luz indirecta." },
      { name: "Fresa silvestre / Fresón", reason: "Tolera sombra parcial ofreciendo frutos aromáticos." }
    ]
  },
  seco: {
    title: "Clima Seco / Baja Disponibilidad de Agua",
    care: [
      "Implementa riego por goteo subterráneo u ollas de barro enterradas junto a las raíces.",
      "Riega exclusivamente al amanecer o al anochecer para minimizar pérdidas por evaporación.",
      "Crea bancales hundidos (tipo zai o waffle garden) que capturen la escasa lluvia.",
      "Aplica acolchado de 8 a 10 cm de espesor sobre toda la superficie cultivada."
    ],
    crops: [
      { name: "Garbanzo y Frijol Tepari", reason: "Leguminosas de raíces profundas altamente eficientes con poca agua." },
      { name: "Nopal / Tuna y Aloe Vera", reason: "Almacenan agua en sus tejidos y resisten olas de calor extremas." },
      { name: "Tomate Cherry y Pimiento", reason: "Con acolchado y riego localizado producen frutos muy concentrados en sabor." },
      { name: "Orégano, Salvia y Romero", reason: "Hojas pequeñas o cerosas diseñadas para minimizar la transpiración." }
    ]
  },
  humedad: {
    title: "Exceso de Humedad / Zonas Húmedas",
    care: [
      "Construye bancales elevados (de 25 a 40 cm de altura) para mantener las raíces por encima del nivel freático.",
      "Abre zanjas de drenaje perimetrales con grava o arena gruesa.",
      "Evita el riego por aspersión; usa preventivo natural como cola de caballo contra hongos.",
      "Aumenta el marco de plantación para que el viento seque rápido el follaje."
    ],
    crops: [
      { name: "Apio y Berro", reason: "Cultivos semiacuáticos o amantes de suelos constantemente húmedos." },
      { name: "Menta y Toronjil (Melisa)", reason: "Vigorosos en terrenos húmedos donde otras plantas sufrirían asfixia radicular." },
      { name: "Col Kale y Acelga", reason: "Soportan bien ambientes frescos y húmedos en bancal elevado." },
      { name: "Malanga / Taro o Jengibre", reason: "Rizomas tropicales adaptados a alta humedad ambiental y edáfica." }
    ]
  }
};

/* --------------------------------------------------------------------------
   INICIALIZACIÓN GENERAL AL CARGAR EL DOM
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  applySunModeUI();
  setupNavigation();
  setupModals();
  setupTasksModule();
  setupToolsModule();
  setupJornadasModule();
  setupPlantIdentifierModule();
  setupEffortModule();
  setupTerrainModule();
  setupVoiceCommands();

  // Botón de reinicio de datos de prueba
  document.getElementById("btn-reset-demo").addEventListener("click", () => {
    state = getInitialState();
    saveState();
    renderAll();
    showVoiceBanner("Datos restaurados", "Se han cargado nuevamente los datos de ejemplo de Huerto Digital.");
  });

  renderAll();
});

function renderAll() {
  renderTasks();
  renderTools();
  renderJornadas();
  renderPlantResults(PLANT_DATABASE.slice(0, 3));
  renderEffortChart();
  renderTerrainGuide(state.selectedTerrain || "arcilloso");
}

/* --------------------------------------------------------------------------
   NAVEGACIÓN Y MODO SOL / ALTO CONTRASTE
   -------------------------------------------------------------------------- */
function setupNavigation() {
  const tabs = document.querySelectorAll(".nav-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      switchModule(tab.dataset.target);
    });
  });

  const btnSun = document.getElementById("btn-sun-mode");
  btnSun.addEventListener("click", () => {
    state.sunMode = !state.sunMode;
    saveState();
    applySunModeUI();
  });
}

function switchModule(targetId) {
  document.querySelectorAll(".nav-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.target === targetId);
  });
  document.querySelectorAll(".module-section").forEach((sec) => {
    sec.classList.toggle("active", sec.id === targetId);
  });
  if (targetId === "mod-esfuerzo") {
    renderEffortChart();
  }
}

function applySunModeUI() {
  const isSun = Boolean(state.sunMode);
  document.body.classList.toggle("sun-mode", isSun);
  const btn = document.getElementById("btn-sun-mode");
  const label = document.getElementById("sun-mode-label");
  btn.setAttribute("aria-pressed", String(isSun));
  label.textContent = isSun ? "Activado" : "Desactivado";
}

function setupModals() {
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-close");
      document.getElementById(id).classList.add("hidden");
    });
  });

  document.querySelectorAll(".modal").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.add("hidden");
      }
    });
  });
}

/* --------------------------------------------------------------------------
   MÓDULO 1: LISTA DE TAREAS, TRABAJO EN PAREJA Y ANOTACIONES
   -------------------------------------------------------------------------- */
function setupTasksModule() {
  const btnOpen = document.getElementById("btn-open-task-modal");
  const modal = document.getElementById("task-modal");
  const form = document.getElementById("task-form");

  btnOpen.addEventListener("click", () => {
    document.getElementById("task-modal-title").textContent = "Nueva Tarea del Huerto";
    document.getElementById("task-id").value = "";
    form.reset();
    document.getElementById("task-zone").value = "Bancal General";
    modal.classList.remove("hidden");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("task-id").value;
    const title = document.getElementById("task-title").value.trim();
    const zone = document.getElementById("task-zone").value.trim() || "Bancal General";
    const person1 = document.getElementById("task-person1").value.trim();
    const person2 = document.getElementById("task-person2").value.trim();
    const status = document.getElementById("task-status").value;

    if (!title || !person1) return;

    if (id) {
      const existing = state.tasks.find((t) => t.id === id);
      if (existing) {
        existing.title = title;
        existing.zone = zone;
        existing.person1 = person1;
        existing.person2 = person2;
        existing.status = status;
      }
    } else {
      state.tasks.unshift({
        id: "t" + Date.now(),
        title,
        zone,
        person1,
        person2,
        status,
        notes: []
      });
    }

    saveState();
    renderTasks();
    modal.classList.add("hidden");
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currentFilter = btn.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderTasks();
    });
  });
}

function renderTasks() {
  const container = document.getElementById("tasks-list");
  const pendingCount = state.tasks.filter((t) => t.status === "pendiente").length;
  const doneCount = state.tasks.filter((t) => t.status === "realizada").length;
  const sharedCount = state.tasks.filter((t) => t.person1 && t.person2).length;

  document.getElementById("kpi-pending").textContent = pendingCount;
  document.getElementById("kpi-done").textContent = doneCount;
  document.getElementById("kpi-shared").textContent = sharedCount;

  const filtered = state.tasks.filter((t) => {
    if (state.currentFilter === "pendiente") return t.status === "pendiente";
    if (state.currentFilter === "realizada") return t.status === "realizada";
    if (state.currentFilter === "compartida") return Boolean(t.person1 && t.person2);
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="card"><p>No hay tareas en esta categoría. Pulsa <strong>+ Nueva Tarea</strong> para crear una.</p></div>`;
    return;
  }

  container.innerHTML = filtered
    .map((task) => {
      const isShared = Boolean(task.person1 && task.person2);
      const isDone = task.status === "realizada";

      const notesHtml =
        task.notes && task.notes.length > 0
          ? `<ul class="notes-list">
              ${task.notes
                .map(
                  (n) =>
                    `<li class="note-item"><span class="note-author">${escapeHtml(n.author)}</span> (${escapeHtml(
                      n.time
                    )}): ${escapeHtml(n.text)}</li>`
                )
                .join("")}
            </ul>`
          : `<p style="font-size:0.85rem; margin-bottom:0.5rem;">Sin anotaciones todavía. Deja la primera observación.</p>`;

      return `
        <article class="card ${isDone ? "card-completed" : ""}">
          <div>
            <div class="card-top">
              <span class="badge ${isDone ? "badge-black" : "badge-blue"}">
                ${isDone ? "✓ Realizada" : "⏳ Por realizar"}
              </span>
              ${
                isShared
                  ? `<span class="badge badge-shared">👥 Trabajo Compartido (2 personas)</span>`
                  : `<span class="badge badge-white">👤 Individual</span>`
              }
            </div>

            <h3 class="card-title" style="margin-top:0.65rem;">${escapeHtml(task.title)}</h3>

            <div class="card-meta">
              <span><strong>Zona:</strong> ${escapeHtml(task.zone)}</span>
              <span><strong>Equipo asignado:</strong> ${escapeHtml(task.person1)}${
        isShared ? ` y ${escapeHtml(task.person2)}` : ""
      }</span>
            </div>
          </div>

          <!-- Sección de anotaciones y retroalimentación -->
          <div class="notes-box">
            <div class="notes-header">💬 Anotaciones y retroalimentación (${task.notes.length})</div>
            ${notesHtml}
            <form class="note-form" data-task-id="${task.id}">
              <input type="text" placeholder="Escribe retroalimentación..." aria-label="Añadir anotación" required />
              <button type="submit" class="btn btn-small btn-primary">Enviar</button>
            </form>
          </div>

          <div class="card-actions">
            <button type="button" class="btn btn-small ${isDone ? "btn-outline" : "btn-primary"}" data-toggle-task="${
        task.id
      }">
              ${isDone ? "↺ Reabrir tarea" : "✓ Marcar realizada"}
            </button>
            <button type="button" class="btn btn-small btn-outline" data-edit-task="${task.id}">
              ✏️ Editar
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  // Eventos de cambiar estado
  container.querySelectorAll("[data-toggle-task]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const task = state.tasks.find((t) => t.id === btn.dataset.toggleTask);
      if (task) {
        task.status = task.status === "realizada" ? "pendiente" : "realizada";
        saveState();
        renderTasks();
      }
    });
  });

  // Eventos de editar tarea
  container.querySelectorAll("[data-edit-task]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const task = state.tasks.find((t) => t.id === btn.dataset.editTask);
      if (!task) return;
      document.getElementById("task-modal-title").textContent = "Editar Tarea";
      document.getElementById("task-id").value = task.id;
      document.getElementById("task-title").value = task.title;
      document.getElementById("task-zone").value = task.zone;
      document.getElementById("task-person1").value = task.person1;
      document.getElementById("task-person2").value = task.person2 || "";
      document.getElementById("task-status").value = task.status;
      document.getElementById("task-modal").classList.remove("hidden");
    });
  });

  // Eventos de añadir anotación / retroalimentación
  container.querySelectorAll(".note-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input");
      const text = input.value.trim();
      if (!text) return;
      const task = state.tasks.find((t) => t.id === form.dataset.taskId);
      if (task) {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, "0");
        const mm = String(now.getMinutes()).padStart(2, "0");
        task.notes.push({
          author: "Equipo Huerto",
          text,
          time: `Hoy ${hh}:${mm}`
        });
        saveState();
        renderTasks();
      }
    });
  });
}

/* --------------------------------------------------------------------------
   MÓDULO 2: ORGANIZADOR DE HERRAMIENTAS Y CRONÓMETRO EN VIVO
   -------------------------------------------------------------------------- */
function setupToolsModule() {
  const useModal = document.getElementById("use-tool-modal");
  const useForm = document.getElementById("use-tool-form");

  useForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("use-tool-id").value;
    const user = document.getElementById("tool-user-name").value.trim();
    if (!id || !user) return;

    const tool = state.tools.find((t) => t.id === id);
    if (tool) {
      tool.inUse = true;
      tool.user = user;
      tool.startedAt = Date.now();
      saveState();
      renderTools();
    }
    useModal.classList.add("hidden");
  });

  const newModal = document.getElementById("new-tool-modal");
  const newForm = document.getElementById("new-tool-form");

  document.getElementById("btn-open-tool-modal").addEventListener("click", () => {
    newForm.reset();
    newModal.classList.remove("hidden");
  });

  newForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("new-tool-name").value.trim();
    const category = document.getElementById("new-tool-category").value;
    if (!name) return;

    state.tools.push({
      id: "h" + Date.now(),
      name,
      category,
      inUse: false,
      user: "",
      startedAt: null
    });
    saveState();
    renderTools();
    newModal.classList.add("hidden");
  });

  // Actualización en vivo cada segundo para los cronómetros de herramientas en uso
  setInterval(updateLiveToolTimers, 1000);
}

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s`;
}

function updateLiveToolTimers() {
  document.querySelectorAll("[data-tool-timer]").forEach((el) => {
    const startedAt = Number(el.getAttribute("data-tool-timer"));
    if (startedAt) {
      el.textContent = formatDuration(Date.now() - startedAt);
    }
  });
}

function renderTools() {
  const grid = document.getElementById("tools-grid");
  const total = state.tools.length;
  const inUseCount = state.tools.filter((t) => t.inUse).length;
  const availableCount = total - inUseCount;

  document.getElementById("kpi-tools-total").textContent = total;
  document.getElementById("kpi-tools-available").textContent = availableCount;
  document.getElementById("kpi-tools-inuse").textContent = inUseCount;

  grid.innerHTML = state.tools
    .map((tool) => {
      const elapsed = tool.inUse && tool.startedAt ? formatDuration(Date.now() - tool.startedAt) : "00h 00m 00s";

      return `
        <article class="card ${tool.inUse ? "card-in-use" : ""}">
          <div>
            <div class="card-top">
              <span class="badge ${tool.inUse ? "badge-blue" : "badge-white"}">
                ${tool.inUse ? "🔒 En uso" : "✅ Disponible"}
              </span>
              <span class="badge badge-black">${escapeHtml(tool.category)}</span>
            </div>

            <h3 class="card-title" style="margin-top:0.65rem;">${escapeHtml(tool.name)}</h3>

            ${
              tool.inUse
                ? `
                  <div class="card-meta" style="margin-bottom:0.6rem;">
                    <span><strong>Utilizada por:</strong> ${escapeHtml(tool.user)}</span>
                  </div>
                  <div class="timer-box">
                    <span><strong>Tiempo de uso:</strong></span>
                    <span class="timer-value" data-tool-timer="${tool.startedAt}">${elapsed}</span>
                  </div>
                `
                : `<p class="card-meta">Lista en el cobertizo para ser retirada.</p>`
            }
          </div>

          <div class="card-actions">
            ${
              tool.inUse
                ? `<button type="button" class="btn btn-dark" data-return-tool="${tool.id}">↩ Devolver herramienta</button>`
                : `<button type="button" class="btn btn-primary" data-take-tool="${tool.id}">✋ Tomar herramienta</button>`
            }
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll("[data-take-tool]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tool = state.tools.find((t) => t.id === btn.dataset.takeTool);
      if (!tool) return;
      document.getElementById("use-tool-id").value = tool.id;
      document.getElementById("use-tool-name-display").textContent = `Herramienta seleccionada: ${tool.name}`;
      document.getElementById("tool-user-name").value = "";
      document.getElementById("use-tool-modal").classList.remove("hidden");
    });
  });

  grid.querySelectorAll("[data-return-tool]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tool = state.tools.find((t) => t.id === btn.dataset.returnTool);
      if (!tool) return;
      tool.inUse = false;
      tool.user = "";
      tool.startedAt = null;
      saveState();
      renderTools();
    });
  });
}

/* --------------------------------------------------------------------------
   MÓDULO 4: AVISO DE JORNADAS Y CONFIRMACIÓN DE ASISTENCIA
   -------------------------------------------------------------------------- */
function setupJornadasModule() {
  const modal = document.getElementById("jornada-modal");
  const form = document.getElementById("jornada-form");

  document.getElementById("btn-open-jornada-modal").addEventListener("click", () => {
    form.reset();
    modal.classList.remove("hidden");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("jornada-title").value.trim();
    const date = document.getElementById("jornada-date").value;
    const time = document.getElementById("jornada-time").value.trim();
    const description = document.getElementById("jornada-desc").value.trim() || "Actividad comunitaria abierta.";

    if (!title || !date || !time) return;

    state.jornadas.unshift({
      id: "j" + Date.now(),
      title,
      date,
      time,
      description,
      joined: true,
      attendees: ["Tú (Organizador)"]
    });

    saveState();
    renderJornadas();
    modal.classList.add("hidden");
  });
}

function renderJornadas() {
  const container = document.getElementById("jornadas-list");

  container.innerHTML = state.jornadas
    .map((j) => {
      const pills = j.attendees
        .map((person) => `<span class="attendee-pill">${escapeHtml(person)}</span>`)
        .join("");

      return `
        <article class="card ${j.joined ? "card-in-use" : ""}">
          <div>
            <div class="card-top">
              <span class="badge badge-blue">📅 ${escapeHtml(j.date)}</span>
              <span class="badge badge-black">⏰ ${escapeHtml(j.time)}</span>
            </div>

            <h3 class="card-title" style="margin-top:0.65rem;">${escapeHtml(j.title)}</h3>
            <p>${escapeHtml(j.description)}</p>

            <div>
              <strong>Asistentes confirmados (${j.attendees.length}):</strong>
              <div class="attendees-list">${pills}</div>
            </div>
          </div>

          <div class="card-actions">
            <button type="button" class="btn btn-large ${j.joined ? "btn-dark" : "btn-primary"}" data-join-jornada="${
        j.id
      }">
              ${j.joined ? "✓ Apuntado (Cancelar asistencia)" : "🙋 Asistiré / Apuntarme"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  container.querySelectorAll("[data-join-jornada]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const jornada = state.jornadas.find((item) => item.id === btn.dataset.joinJornada);
      if (!jornada) return;

      const userLabel = "Tú (Voluntario)";
      if (jornada.joined) {
        jornada.joined = false;
        jornada.attendees = jornada.attendees.filter((a) => !a.startsWith("Tú"));
      } else {
        jornada.joined = true;
        if (!jornada.attendees.some((a) => a.startsWith("Tú"))) {
          jornada.attendees.push(userLabel);
        }
      }
      saveState();
      renderJornadas();
    });
  });
}

/* --------------------------------------------------------------------------
   MÓDULO 5: IDENTIFICADOR DE PLANTAS POR APARIENCIA
   -------------------------------------------------------------------------- */
function setupPlantIdentifierModule() {
  const form = document.getElementById("plant-id-form");
  const btnClear = document.getElementById("btn-clear-plant-form");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const keyword = document.getElementById("plant-keyword").value.trim().toLowerCase();
    const leafColor = document.getElementById("plant-leaf-color").value;
    const leafShape = document.getElementById("plant-leaf-shape").value;
    const flower = document.getElementById("plant-flower").value;
    const height = document.getElementById("plant-height").value;
    const texture = document.getElementById("plant-texture").value;

    const scored = PLANT_DATABASE.map((plant) => {
      let score = 0;
      if (leafColor && plant.leafColor === leafColor) score += 25;
      if (leafShape && plant.leafShape === leafShape) score += 25;
      if (flower && plant.flower === flower) score += 20;
      if (height && plant.height === height) score += 15;
      if (texture && plant.texture === texture) score += 20;

      if (keyword) {
        const words = keyword.split(/\s+/);
        words.forEach((w) => {
          if (w.length > 2 && (plant.name.toLowerCase().includes(w) || plant.keywords.some((k) => k.includes(w)))) {
            score += 30;
          }
        });
      }

      return { plant, score };
    })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    const matches = scored.length > 0 ? scored.slice(0, 3).map((s) => s.plant) : PLANT_DATABASE.slice(0, 2);
    renderPlantResults(matches, scored.length === 0);
  });

  btnClear.addEventListener("click", () => {
    form.reset();
    renderPlantResults(PLANT_DATABASE.slice(0, 3));
  });
}

function renderPlantResults(plants, isFallback = false) {
  const container = document.getElementById("plant-results-list");
  const banner = isFallback
    ? `<div class="highlight-box">No hubo coincidencia exacta; te mostramos las especies más habituales del huerto:</div>`
    : "";

  container.innerHTML =
    banner +
    plants
      .map(
        (p) => `
      <article class="card">
        <div class="card-top">
          <h4 class="card-title" style="margin:0;">🌿 ${escapeHtml(p.name)}</h4>
          <span class="badge badge-blue">Ficha de Cuidados</span>
        </div>
        <div class="card-meta">
          <span><strong>☀️ Luz:</strong> ${escapeHtml(p.care.light)}</span>
          <span><strong>💧 Riego:</strong> ${escapeHtml(p.care.water)}</span>
          <span><strong>🌱 Suelo:</strong> ${escapeHtml(p.care.soil)}</span>
          <span><strong>💡 Consejo clave:</strong> ${escapeHtml(p.care.tip)}</span>
        </div>
      </article>
    `
      )
      .join("");
}

/* --------------------------------------------------------------------------
   MÓDULO 6: GRÁFICO COMPARATIVO DE ESFUERZO MENSUAL
   -------------------------------------------------------------------------- */
const MONTH_NAMES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

function setupEffortModule() {
  const form = document.getElementById("effort-log-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const monthIndex = Number(document.getElementById("effort-month").value);
    const hours = Number(document.getElementById("effort-hours").value);
    if (Number.isNaN(monthIndex) || hours <= 0) return;

    state.monthlyHours[monthIndex] = (state.monthlyHours[monthIndex] || 0) + hours;
    saveState();
    renderEffortChart();
  });
}

function renderEffortChart() {
  const data = state.monthlyHours;
  const total = data.reduce((acc, v) => acc + v, 0);
  const maxVal = Math.max(...data);
  const maxIdx = data.indexOf(maxVal);
  const avg = (total / 12).toFixed(1);

  document.getElementById("kpi-total-hours").textContent = `${total} h`;
  document.getElementById("kpi-peak-month").textContent = `${MONTH_NAMES[maxIdx]} (${maxVal} h)`;
  document.getElementById("kpi-avg-hours").textContent = `${avg} h`;

  const canvas = document.getElementById("effort-chart");
  const fallback = document.getElementById("css-fallback-chart");

  if (typeof window.Chart !== "undefined" && canvas) {
    canvas.classList.remove("hidden");
    fallback.classList.add("hidden");

    if (effortChartInstance) {
      effortChartInstance.destroy();
    }

    effortChartInstance = new Chart(canvas, {
      type: "bar",
      data: {
        labels: MONTH_NAMES,
        datasets: [
          {
            label: "Horas trabajadas por mes",
            data,
            backgroundColor: "#0052CC",
            borderColor: "#0A0A0A",
            borderWidth: 2,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: "#0A0A0A",
              font: { weight: "bold", size: 13 }
            }
          }
        },
        scales: {
          x: {
            ticks: { color: "#0A0A0A", font: { weight: "bold" } },
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            ticks: { color: "#0A0A0A", font: { weight: "bold" } },
            title: {
              display: true,
              text: "Horas de esfuerzo",
              color: "#0A0A0A",
              font: { weight: "bold" }
            }
          }
        }
      }
    });
  } else {
    // Respaldo en CSS puro si no cargó Chart.js
    canvas.classList.add("hidden");
    fallback.classList.remove("hidden");
    const ceiling = Math.max(maxVal, 10);
    fallback.innerHTML = data
      .map((val, idx) => {
        const pct = Math.round((val / ceiling) * 100);
        return `
          <div class="css-bar-col">
            <span class="css-bar-label">${val}h</span>
            <div class="css-bar-fill" style="height:${pct}%;" title="${MONTH_NAMES[idx]}: ${val} horas"></div>
            <span class="css-bar-label">${MONTH_NAMES[idx]}</span>
          </div>
        `;
      })
      .join("");
  }
}

/* --------------------------------------------------------------------------
   MÓDULO 7: GUÍA DE TERRENO Y ALTERNATIVAS DE CULTIVO
   -------------------------------------------------------------------------- */
function setupTerrainModule() {
  document.querySelectorAll(".terrain-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.terrain;
      state.selectedTerrain = key;
      saveState();
      renderTerrainGuide(key);
    });
  });
}

function renderTerrainGuide(terrainKey) {
  document.querySelectorAll(".terrain-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.terrain === terrainKey);
  });

  const info = TERRAIN_DATA[terrainKey] || TERRAIN_DATA.arcilloso;
  const output = document.getElementById("terrain-guide-output");

  output.innerHTML = `
    <article class="card">
      <div>
        <span class="badge badge-black">Guía de Manejo</span>
        <h3 class="card-title" style="margin-top:0.65rem;">Cuidados para: ${escapeHtml(info.title)}</h3>
        <ul class="guide-list">
          ${info.care.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
        </ul>
      </div>
    </article>

    <article class="card">
      <div>
        <span class="badge badge-blue">Alternativas Recomendadas</span>
        <h3 class="card-title" style="margin-top:0.65rem;">Cultivos que mejor se adaptan</h3>
        <div class="stack-list">
          ${info.crops
            .map(
              (c) => `
            <div class="crop-alt-item">
              <strong>🌱 ${escapeHtml(c.name)}</strong>
              <p style="margin:0.25rem 0 0; font-size:0.92rem;">${escapeHtml(c.reason)}</p>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    </article>
  `;
}

/* --------------------------------------------------------------------------
   MÓDULO 3: ACCESIBILIDAD Y COMANDOS DE VOZ (Web Speech API + Simulación)
   -------------------------------------------------------------------------- */
function setupVoiceCommands() {
  const btnMic = document.getElementById("btn-voice-mic");
  const btnDrawer = document.getElementById("btn-voice-drawer");
  const modal = document.getElementById("voice-commands-modal");
  const btnRealVoice = document.getElementById("btn-start-real-voice");
  const btnCloseBanner = document.getElementById("btn-close-voice-banner");

  btnDrawer.addEventListener("click", () => modal.classList.remove("hidden"));
  btnCloseBanner.addEventListener("click", () => {
    document.getElementById("voice-status-banner").classList.add("hidden");
  });

  document.querySelectorAll(".voice-preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      modal.classList.add("hidden");
      processVoiceCommand(btn.dataset.cmd);
    });
  });

  btnMic.addEventListener("click", () => startSpeechRecognition());
  btnRealVoice.addEventListener("click", () => {
    modal.classList.add("hidden");
    startSpeechRecognition();
  });
}

function startSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btnMic = document.getElementById("btn-voice-mic");

  if (!SpeechRecognition) {
    showVoiceBanner(
      "Micrófono no disponible en este navegador",
      "Usa el botón '💬 Comandos' junto al micrófono para ejecutar comandos de voz simulados."
    );
    document.getElementById("voice-commands-modal").classList.remove("hidden");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "es-ES";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  btnMic.classList.add("listening");
  showVoiceBanner("🎙️ Escuchando...", "Habla claro: 'Ir a herramientas', 'Activar modo sol' o 'Nueva tarea regar lechugas'.");

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    processVoiceCommand(transcript);
  };

  recognition.onerror = () => {
    btnMic.classList.remove("listening");
    showVoiceBanner(
      "No se pudo captar audio",
      "Verifica permisos del micrófono o utiliza los comandos rápidos en '💬 Comandos'."
    );
  };

  recognition.onend = () => {
    btnMic.classList.remove("listening");
  };

  recognition.start();
}

function processVoiceCommand(rawText) {
  const cmd = rawText.toLowerCase().trim();
  let feedback = `Comando reconocido: "${rawText}"`;

  if (cmd.includes("modo sol") || cmd.includes("contraste")) {
    state.sunMode = !state.sunMode;
    saveState();
    applySunModeUI();
    feedback = state.sunMode ? "Modo Sol de alto contraste ACTIVADO." : "Modo Sol DESACTIVADO.";
  } else if (cmd.includes("herramienta")) {
    switchModule("mod-herramientas");
    feedback = "Mostrando Organizador de Herramientas.";
  } else if (cmd.includes("jornada")) {
    switchModule("mod-jornadas");
    feedback = "Mostrando Aviso de Jornadas.";
  } else if (cmd.includes("planta") || cmd.includes("identificar")) {
    switchModule("mod-plantas");
    feedback = "Mostrando Identificador de Plantas.";
  } else if (cmd.includes("esfuerzo") || cmd.includes("gráfico") || cmd.includes("grafico")) {
    switchModule("mod-esfuerzo");
    feedback = "Mostrando Gráfico Comparativo de Esfuerzo.";
  } else if (cmd.includes("terreno") || cmd.includes("suelo")) {
    switchModule("mod-terreno");
    feedback = "Mostrando Guía de Terreno y Alternativas.";
  } else if (cmd.startsWith("nueva tarea")) {
    const taskTitle = rawText.replace(/^nueva tarea/i, "").trim() || "Tarea creada por voz";
    state.tasks.unshift({
      id: "t" + Date.now(),
      title: taskTitle.charAt(0).toUpperCase() + taskTitle.slice(1),
      zone: "Comando de Voz",
      person1: "Usuario Voz",
      person2: "",
      status: "pendiente",
      notes: [{ author: "Sistema Voz", text: "Creada mediante comando manos libres.", time: "Ahora" }]
    });
    saveState();
    switchModule("mod-tareas");
    renderTasks();
    feedback = `Tarea agregada por voz: "${taskTitle}"`;
  } else if (cmd.includes("tarea")) {
    switchModule("mod-tareas");
    feedback = "Mostrando Lista de Tareas.";
  } else {
    feedback = `No se reconoció la acción para "${rawText}". Prueba: "Ir a herramientas" o "Modo sol".`;
  }

  showVoiceBanner("Asistente de Voz Huerto Digital", feedback);
}

function showVoiceBanner(title, text) {
  const banner = document.getElementById("voice-status-banner");
  document.getElementById("voice-banner-title").textContent = title;
  document.getElementById("voice-banner-text").textContent = text;
  banner.classList.remove("hidden");
}

/* --------------------------------------------------------------------------
   UTILIDAD DE SEGURIDAD XSS
   -------------------------------------------------------------------------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
