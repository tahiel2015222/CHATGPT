const cameras = ["CAM 1", "CAM 2", "CAM 3", "PASILLO IZQ", "PASILLO DER"];

const enemies = [
  { name: "ChatGPT", pos: 0, ai: 0.63, side: "left" },
  { name: "Grok", pos: 0, ai: 0.58, side: "right" },
  { name: "Gemini", pos: 0, ai: 0.55, side: "left" },
  { name: "Claude", pos: 0, ai: 0.51, side: "right" },
];

const state = {
  hour: 0,
  power: 100,
  camsOpen: false,
  leftDoor: false,
  rightDoor: false,
  activeCam: 0,
  ended: false,
};

const ui = {
  hour: document.getElementById("hour"),
  power: document.getElementById("power"),
  status: document.getElementById("status"),
  camsPanel: document.getElementById("camsPanel"),
  camsToggle: document.getElementById("camsToggle"),
  camButtons: document.getElementById("camButtons"),
  cameraFeed: document.getElementById("cameraFeed"),
  cameraLabel: document.getElementById("cameraLabel"),
  leftDoorBtn: document.getElementById("leftDoorBtn"),
  rightDoorBtn: document.getElementById("rightDoorBtn"),
  log: document.getElementById("log"),
  overlay: document.getElementById("overlay"),
  overlayTitle: document.getElementById("overlayTitle"),
  overlayText: document.getElementById("overlayText"),
  restartBtn: document.getElementById("restartBtn"),
};

function logEvent(text, cls = "") {
  const li = document.createElement("li");
  li.textContent = text;
  if (cls) li.classList.add(cls);
  ui.log.prepend(li);
}

function setDoor(side, closed) {
  state[side === "left" ? "leftDoor" : "rightDoor"] = closed;
  const btn = side === "left" ? ui.leftDoorBtn : ui.rightDoorBtn;
  btn.textContent = `Puerta ${side === "left" ? "Izquierda" : "Derecha"}: ${closed ? "CERRADA" : "ABIERTA"}`;
  btn.classList.toggle("door-closed", closed);
}

function renderCamButtons() {
  cameras.forEach((cam, i) => {
    const b = document.createElement("button");
    b.textContent = cam;
    b.addEventListener("click", () => {
      state.activeCam = i;
      renderCameraFeed();
    });
    ui.camButtons.appendChild(b);
  });
}

function renderCameraFeed() {
  const cam = cameras[state.activeCam];
  ui.cameraLabel.textContent = cam;
  const here = enemies.filter((e) => e.pos === state.activeCam).map((e) => e.name);
  ui.cameraFeed.innerHTML = here.length
    ? `Señales detectadas: <strong>${here.join(", ")}</strong>`
    : "Solo estática y ruido digital...";
}

function openCams(open) {
  state.camsOpen = open;
  ui.camsPanel.classList.toggle("hidden", !open);
  ui.camsToggle.textContent = open ? "Cerrar Cámaras" : "Abrir Cámaras";
  if (open) renderCameraFeed();
}

function consumePower() {
  let base = 0.35;
  if (state.camsOpen) base += 0.45;
  if (state.leftDoor) base += 0.55;
  if (state.rightDoor) base += 0.55;
  state.power = Math.max(0, state.power - base);
  ui.power.textContent = state.power.toFixed(0);
  if (state.power <= 0) {
    endGame(false, "Te quedaste sin energía. La oficina quedó indefensa.");
  }
}

function enemyStep() {
  enemies.forEach((enemy) => {
    if (Math.random() < enemy.ai) {
      enemy.pos = Math.min(enemy.pos + 1, cameras.length - 1);
      if (enemy.pos >= cameras.length - 1) {
        const blocked = enemy.side === "left" ? state.leftDoor : state.rightDoor;
        if (!blocked) {
          endGame(false, `${enemy.name} entró por la ${enemy.side === "left" ? "izquierda" : "derecha"}.`);
        } else {
          logEvent(`${enemy.name} fue bloqueado en la puerta ${enemy.side}.`, "log-good");
          enemy.pos = Math.max(0, enemy.pos - 2);
        }
      }
    }
  });
  if (state.camsOpen) renderCameraFeed();
}

function updateClock() {
  state.hour += 1;
  const displayHour = state.hour === 0 ? 12 : state.hour;
  ui.hour.textContent = `${displayHour} AM`;
  if (state.hour >= 6) {
    endGame(true, "¡Sobreviviste hasta las 6 AM!");
  }
}

function endGame(win, text) {
  if (state.ended) return;
  state.ended = true;
  ui.overlay.classList.remove("hidden");
  ui.overlayTitle.textContent = win ? "NOCHE COMPLETADA" : "GAME OVER";
  ui.overlayText.textContent = text;
  ui.status.textContent = win ? "Victoria" : "Derrota";
  logEvent(text, win ? "log-good" : "log-danger");
}

function setupControls() {
  ui.leftDoorBtn.addEventListener("click", () => setDoor("left", !state.leftDoor));
  ui.rightDoorBtn.addEventListener("click", () => setDoor("right", !state.rightDoor));
  ui.camsToggle.addEventListener("click", () => openCams(!state.camsOpen));
  ui.restartBtn.addEventListener("click", () => window.location.reload());

  document.addEventListener("keydown", (event) => {
    if (state.ended) return;

    if (event.code === "KeyQ") {
      setDoor("left", !state.leftDoor);
      logEvent("Atajo: puerta izquierda alternada.");
      return;
    }

    if (event.code === "KeyE") {
      setDoor("right", !state.rightDoor);
      logEvent("Atajo: puerta derecha alternada.");
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();
      openCams(!state.camsOpen);
      logEvent(`Atajo: cámaras ${state.camsOpen ? "abiertas" : "cerradas"}.`);
      return;
    }

    const digit = Number(event.key);
    if (digit >= 1 && digit <= cameras.length && state.camsOpen) {
      state.activeCam = digit - 1;
      renderCameraFeed();
      logEvent(`Atajo: cambiando a ${cameras[state.activeCam]}.`);
    }
  });
}

function startGameLoop() {
  const powerTick = setInterval(() => {
    if (state.ended) return clearInterval(powerTick);
    consumePower();
  }, 1000);

  const enemyTick = setInterval(() => {
    if (state.ended) return clearInterval(enemyTick);
    enemyStep();
  }, 2200);

  const hourTick = setInterval(() => {
    if (state.ended) return clearInterval(hourTick);
    updateClock();
  }, 15000);

  logEvent("Turno iniciado. Monitorea a las IAs y administra energía.");
}

renderCamButtons();
setupControls();
startGameLoop();
