const pomodoroInput = document.getElementById("pomodoroInput");
const breakInput = document.getElementById("breakInput");
const timeDisplay = document.getElementById("timeDisplay");
const modeLabel = document.getElementById("modeLabel");
const progressFill = document.getElementById("progressFill");
const startPauseBtn = document.getElementById("startPauseBtn");
const resetBtn = document.getElementById("resetBtn");
const switchModeBtn = document.getElementById("switchModeBtn");
const historyList = document.getElementById("historyList");
const sessionCount = document.getElementById("sessionCount");
const quoteText = document.getElementById("quoteText");

let isRunning = false;
let isPomodoro = true;
let timer = null;
let totalSeconds = Number(pomodoroInput.value) * 60;
let remainingSeconds = totalSeconds;

function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(remainingSeconds);
  modeLabel.textContent = `Modo atual: ${isPomodoro ? "Pomodoro" : "Descanso"}`;

  const progress = ((totalSeconds - remainingSeconds) / totalSeconds) * 100;
  progressFill.style.width = `${progress}%`;
}

function applyCurrentModeTime() {
  totalSeconds = (isPomodoro ? Number(pomodoroInput.value) : Number(breakInput.value)) * 60;
  remainingSeconds = totalSeconds;
  updateDisplay();
}

function saveSessionHistory() {
  const history = JSON.parse(localStorage.getItem("pomodoroHistory")) || [];
  const now = new Date();

  history.unshift({
    date: now.toLocaleDateString("pt-PT"),
    time: now.toLocaleTimeString("pt-PT"),
    mode: "Pomodoro concluído"
  });

  localStorage.setItem("pomodoroHistory", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem("pomodoroHistory")) || [];
  historyList.innerHTML = "";

  history.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.mode} - ${item.date} às ${item.time}`;
    historyList.appendChild(li);
  });

  sessionCount.textContent = history.length;
}

function tick() {
  if (remainingSeconds > 0) {
    remainingSeconds--;
    updateDisplay();
  } else {
    clearInterval(timer);
    isRunning = false;
    startPauseBtn.textContent = "Iniciar";

    if (isPomodoro) {
      saveSessionHistory();
      alert("Pomodoro concluído! Hora da pausa.");
    } else {
      alert("Descanso concluído! Volta ao foco.");
    }

    isPomodoro = !isPomodoro;
    applyCurrentModeTime();
  }
}

startPauseBtn.addEventListener("click", () => {
  if (!isRunning) {
    timer = setInterval(tick, 1000);
    isRunning = true;
    startPauseBtn.textContent = "Pausar";
  } else {
    clearInterval(timer);
    isRunning = false;
    startPauseBtn.textContent = "Iniciar";
  }
});

resetBtn.addEventListener("click", () => {
  clearInterval(timer);
  isRunning = false;
  startPauseBtn.textContent = "Iniciar";
  applyCurrentModeTime();
});

switchModeBtn.addEventListener("click", () => {
  clearInterval(timer);
  isRunning = false;
  startPauseBtn.textContent = "Iniciar";
  isPomodoro = !isPomodoro;
  applyCurrentModeTime();
});

pomodoroInput.addEventListener("change", () => {
  if (isPomodoro) applyCurrentModeTime();
});

breakInput.addEventListener("change", () => {
  if (!isPomodoro) applyCurrentModeTime();
});

async function loadQuote() {
  try {
    const response = await fetch("./data/quote.json");
    const data = await response.json();
    quoteText.textContent = data.message;
  } catch (error) {
    quoteText.textContent = "Não foi possível carregar a frase.";
    console.error("Erro no fetch:", error);
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./service-worker.js");
      console.log("Service Worker registado com sucesso.");
    } catch (error) {
      console.error("Erro ao registar Service Worker:", error);
    }
  });
}

applyCurrentModeTime();
renderHistory();
loadQuote();