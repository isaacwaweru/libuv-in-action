// --- LIVE EVENT LOOP PHASES (dynamic cycling to show libuv cycle animation)
const phases = [
  {
    name: "timers",
    icon: "fa-hourglass-half",
    desc: "setTimeout / setInterval callbacks execute",
  },
  {
    name: "I/O callbacks",
    icon: "fa-network-wired",
    desc: "Network, stream, and most I/O callbacks (except close, timers)",
  },
  {
    name: "idle / prepare",
    icon: "fa-bed",
    desc: "Internal libuv idle & prepare phase (used internally)",
  },
  {
    name: "poll",
    icon: "fa-plug",
    desc: "Retrieve new I/O events; block for new events if none pending",
  },
  {
    name: "check",
    icon: "fa-check-double",
    desc: "setImmediate() callbacks",
  },
  {
    name: "close",
    icon: "fa-door-closed",
    desc: "Close event callbacks (socket.on('close'))",
  },
];

let activeIdx = 0;
const phaseContainer = document.getElementById("phaseContainer");
const currentPhaseNameSpan = document.getElementById("currentPhaseName");
const phaseDescSpan = document.getElementById("phaseDescription");
const phaseProgressBar = document.getElementById("phaseProgress");

function renderPhases() {
  if (!phaseContainer) return;
  phaseContainer.innerHTML = "";
  phases.forEach((phase, idx) => {
    const isActive = idx === activeIdx;
    const baseClasses =
      "phase-item flex flex-col items-center p-3 rounded-xl text-center transition-all cursor-default backdrop-blur-sm border ";
    const activeClasses =
      "phase-active bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-lg border-indigo-400";
    const inactiveClasses =
      "bg-white/20 text-indigo-100 border-indigo-300/40 hover:bg-white/30";
    const card = document.createElement("div");
    card.className = baseClasses + (isActive ? activeClasses : inactiveClasses);
    card.innerHTML = `
          <i class="fas ${phase.icon} text-2xl mb-2 ${isActive ? "animate-bounce" : ""}"></i>
          <span class="text-xs font-semibold uppercase tracking-wide">${phase.name}</span>
        `;
    phaseContainer.appendChild(card);
  });
  // update description and progress bar
  const current = phases[activeIdx];
  currentPhaseNameSpan.innerText = current.name;
  phaseDescSpan.innerText = current.desc;
  phaseProgressBar.style.width = "100%";
  setTimeout(() => {
    phaseProgressBar.style.transition = "width 1.1s linear";
    phaseProgressBar.style.width = "0%";
  }, 10);
}

function nextPhase() {
  activeIdx = (activeIdx + 1) % phases.length;
  renderPhases();
  // reset progress bar width each cycle
  setTimeout(() => {
    phaseProgressBar.style.transition = "width 1.1s linear";
    phaseProgressBar.style.width = "0%";
    setTimeout(() => {
      phaseProgressBar.style.transition = "width 1.1s linear";
      phaseProgressBar.style.width = "100%";
    }, 30);
  }, 50);
}

// initial render
renderPhases();
// progress animation: each phase stays for 2.4 sec (full cycle: ~14.4 sec)
let interval = setInterval(() => {
  nextPhase();
}, 2400);

// optional: reset progress bar smooth loop inside each phase
let progressInterval = setInterval(() => {
  if (phaseProgressBar) {
    phaseProgressBar.style.transition = "width 1.1s linear";
    phaseProgressBar.style.width = "100%";
    setTimeout(() => {
      if (phaseProgressBar) phaseProgressBar.style.width = "0%";
    }, 1100);
  }
}, 2400);

// clean up if needed (not strictly necessary for static page but good practice)
window.addEventListener("beforeunload", () => {
  if (interval) clearInterval(interval);
  if (progressInterval) clearInterval(progressInterval);
});

// add extra hover tooltips for phases? just for style
const style = document.createElement("style");
style.textContent = `
      .phase-item i { transition: transform 0.2s; }
      .phase-item:hover i { transform: scale(1.1); }
      .phase-active i { animation: softPulse 1s infinite; }
      @keyframes bounce {
        0%,100%{transform:translateY(0);} 50%{transform:translateY(-4px);}
      }
      .animate-bounce { animation: bounce 0.8s ease infinite; }
    `;
document.head.appendChild(style);
