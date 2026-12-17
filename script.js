(() => {
  const startScreen = document.getElementById("startScreen");
  const gameScreen = document.getElementById("gameScreen");
  const startBtn = document.getElementById("startBtn");
  const backHomeBtn = document.getElementById("backHomeBtn");
  const statusNote = document.getElementById("statusNote");
  const levelStatus = document.getElementById("levelStatus");
  const levelCards = document.querySelectorAll(".level-card");
  const gameGrid = document.getElementById("gameGrid");
  const hudLevel = document.getElementById("hudLevel");
  const hudPosition = document.getElementById("hudPosition");
  const hudTerritory = document.getElementById("hudTerritory");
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
      const levelBadge = card.querySelector(".level-badge")?.textContent || "Level";
      const levelName = card.querySelector(".level-name")?.textContent || "Selected";
      if (hudLevel) {
        hudLevel.textContent = `${levelBadge}: ${levelName}`;
      }
      if (levelStatus) {
        levelStatus.textContent = `Prepared: ${levelName}`;
        levelStatus.classList.add("is-visible");
      }
    });
  });

  // Render rectangular 10x6 Herbarium Planimeter grid with botanical decorations & player start
  if (gameGrid) {
    const cols = 10;
    const rows = 6;
    const totalCells = cols * rows;
    const playerPos = { row: 2, col: 1 };
    const capturedCells = new Set([`${playerPos.row},${playerPos.col}`]);
    const cells = [];
    const decorMap = new Map([
      ["0,0", "🌿"],
      ["0,9", "🍃"],
      ["1,4", "🌱"],
      ["2,7", "🪴"],
      ["3,3", "🌿"],
      ["4,8", "🌱"],
      ["5,0", "🍃"],
      ["5,5", "🌿"],
      ["5,9", "🪴"],
    ]);

    const updateHud = () => {
      if (hudPosition) {
        hudPosition.textContent = `Row ${playerPos.row + 1}, Col ${playerPos.col + 1}`;
      }
      if (hudTerritory) {
        const count = capturedCells.size;
        const pct = Math.round((count / totalCells) * 100);
        hudTerritory.textContent = `${pct}% (${count}/${totalCells})`;
      }
    };

    const renderPlayerCell = (r, c, isActive) => {
      const cell = cells[r]?.[c];
      if (!cell) return;
      const key = `${r},${c}`;
      if (isActive) {
        capturedCells.add(key);
        cell.classList.add("is-player-start", "is-captured");
        cell.textContent = "🧭";
        cell.setAttribute("aria-label", "Player current position");
      } else {
        cell.classList.remove("is-player-start");
        cell.removeAttribute("aria-label");
        cell.textContent = decorMap.get(key) || "";
      }
      updateHud();
    };

    for (let r = 0; r < rows; r += 1) {
      cells[r] = [];
      for (let c = 0; c < cols; c += 1) {
        const cell = document.createElement("div");
        cell.className = "grid-cell";
        cell.setAttribute("role", "gridcell");

        if (decorMap.has(`${r},${c}`)) {
          cell.classList.add("is-decor");
        }

        cells[r][c] = cell;
        gameGrid.appendChild(cell);
        renderPlayerCell(r, c, r === playerPos.row && c === playerPos.col);
      }
    }

    window.addEventListener("keydown", (event) => {
      if (!gameScreen || gameScreen.hidden) return;

      const moves = {
        ArrowUp: { dr: -1, dc: 0 },
        ArrowDown: { dr: 1, dc: 0 },
        ArrowLeft: { dr: 0, dc: -1 },
        ArrowRight: { dr: 0, dc: 1 },
      };

      const delta = moves[event.key];
      if (!delta) return;

      event.preventDefault();
      const nextRow = playerPos.row + delta.dr;
      const nextCol = playerPos.col + delta.dc;

      if (nextRow < 0 || nextRow >= rows || nextCol < 0 || nextCol >= cols) {
        return;
      }

      renderPlayerCell(playerPos.row, playerPos.col, false);
      playerPos.row = nextRow;
      playerPos.col = nextCol;
      renderPlayerCell(playerPos.row, playerPos.col, true);
    });
  }
})();
