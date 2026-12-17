(() => {
  const startScreen = document.getElementById("startScreen");
  const gameScreen = document.getElementById("gameScreen");
  const startBtn = document.getElementById("startBtn");
  const backHomeBtn = document.getElementById("backHomeBtn");
  const statusNote = document.getElementById("statusNote");
  const levelStatus = document.getElementById("levelStatus");
  const levelCards = document.querySelectorAll(".level-card");
  const particlesContainer = document.getElementById("ambientParticles");
  const greenhouseArch = document.querySelector(".greenhouse-arch");

  // Populate subtle floating pollen/sunlight particles in the greenhouse
  if (particlesContainer) {
    const particleCount = 24;
    for (let i = 0; i < particleCount; i += 1) {
      const dot = document.createElement("span");
      dot.className = "particle";
      const size = 3 + Math.random() * 5;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.top = `${25 + Math.random() * 70}%`;
      dot.style.animationDuration = `${6 + Math.random() * 8}s`;
      dot.style.animationDelay = `${Math.random() * 6}s`;
      particlesContainer.appendChild(dot);
    }
  }

  // Gentle parallax movement on pointer move for an active greenhouse feel
  if (greenhouseArch && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.addEventListener("pointermove", (event) => {
      const xRatio = (event.clientX / window.innerWidth - 0.5) * 14;
      const yRatio = (event.clientY / window.innerHeight - 0.5) * 10;
      greenhouseArch.style.transform = `scale(1.03) translate(${-xRatio}px, ${-yRatio}px)`;
    });
  }

  if (startBtn && startScreen && gameScreen) {
    startBtn.addEventListener("click", () => {
      startScreen.hidden = true;
      gameScreen.hidden = false;
      if (statusNote) {
        statusNote.textContent = "";
        statusNote.classList.remove("is-visible");
      }
      window.dispatchEvent(new CustomEvent("herbarium:start"));
    });
  }

  if (backHomeBtn && startScreen && gameScreen) {
    backHomeBtn.addEventListener("click", () => {
      gameScreen.hidden = true;
      startScreen.hidden = false;
    });
  }

  levelCards.forEach((card) => {
    card.addEventListener("click", () => {
      levelCards.forEach((c) => c.classList.remove("is-selected"));
      card.classList.add("is-selected");
      const levelName = card.querySelector(".level-name")?.textContent || "Selected";
      if (levelStatus) {
        levelStatus.textContent = `Prepared: ${levelName}`;
        levelStatus.classList.add("is-visible");
      }
    });
  });
})();
