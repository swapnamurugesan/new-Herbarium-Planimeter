(() => {
  const startScreen = document.getElementById("startScreen");
  const gameScreen = document.getElementById("gameScreen");
  const startBtn = document.getElementById("startBtn");
  const backHomeBtn = document.getElementById("backHomeBtn");
  const statusNote = document.getElementById("statusNote");
  const levelStatus = document.getElementById("levelStatus");
  const levelCards = document.querySelectorAll(".level-card");
  const gameGrid = document.getElementById("gameGrid");
  const guardWarning = document.getElementById("guardWarning");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const retryBtn = document.getElementById("retryBtn");
  const levelCompleteOverlay = document.getElementById("levelCompleteOverlay");
  const victoryTitle = document.getElementById("victoryTitle");
  const finalScoreText = document.getElementById("finalScoreText");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const returnMapBtn = document.getElementById("returnMapBtn");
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

  const STORAGE_KEY = "herbarium_unlocked_levels";
  const COMPLETED_KEY = "herbarium_completed_levels";
  const savedLevels = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[1]");
  const savedCompleted = JSON.parse(localStorage.getItem(COMPLETED_KEY) || "[]");
  const unlockedLevels = new Set(Array.isArray(savedLevels) && savedLevels.length ? savedLevels : [1]);
  const completedLevels = new Set(Array.isArray(savedCompleted) ? savedCompleted : []);
  let currentLevel = 1;

  const syncLevelCardsUI = () => {
    levelCards.forEach((card) => {
      const lvl = Number(card.dataset.level);
      const isUnlocked = unlockedLevels.has(lvl);
      const isCompleted = completedLevels.has(lvl);
      card.classList.toggle("is-locked", !isUnlocked);
      card.disabled = !isUnlocked;
      const statusEl = card.querySelector(".level-status");
      if (statusEl) {
        if (!isUnlocked) {
          statusEl.textContent = "🔒 Locked";
        } else if (isCompleted) {
          statusEl.textContent = "✓ Completed";
        } else {
          statusEl.textContent = "Unlocked";
        }
      }
    });
  };
  syncLevelCardsUI();

  levelCards.forEach((card) => {
    card.addEventListener("click", () => {
      const lvl = Number(card.dataset.level);
      if (!unlockedLevels.has(lvl)) return;
      currentLevel = lvl;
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
      if (typeof resetBoard === "function") {
        resetBoard();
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
    const trailCells = new Set();
    const cells = [];
    let isGameOver = false;

    const levelConfigs = {
      1: {
        targetPct: 50,
        guardSpeedMs: 750,
        obstacles: new Map(),
        decorMap: new Map([
          ["0,0", "🌿"],
          ["0,9", "🍃"],
          ["1,4", "🌱"],
          ["2,7", "🪴"],
          ["3,3", "🌿"],
          ["4,8", "🌱"],
          ["5,0", "🍃"],
          ["5,5", "🌿"],
          ["5,9", "🪴"],
        ]),
        guardPath: [
          { row: 1, col: 5 },
          { row: 1, col: 6 },
          { row: 2, col: 6 },
          { row: 3, col: 6 },
          { row: 3, col: 5 },
          { row: 2, col: 5 },
        ],
      },
      2: {
        targetPct: 60,
        guardSpeedMs: 420,
        guardIcon: "🦇",
        obstacles: new Map([
          ["0,4", "🪨"],
          ["1,4", "🌵"],
          ["4,4", "🌵"],
          ["5,4", "🪨"],
          ["1,1", "🪨"],
          ["3,2", "⬛"],
          ["0,7", "⬛"],
          ["3,7", "🌵"],
          ["4,7", "🪨"],
        ]),
        decorMap: new Map([
          ["0,0", "🌿"],
          ["0,9", "🪴"],
          ["2,2", "🌱"],
          ["3,8", "🍃"],
          ["5,0", "🌱"],
          ["5,9", "🌿"],
        ]),
        // Cross-garden patrol: sweeps right garden, crosses central gate, patrols left garden, and returns
        guardPath: [
          { row: 1, col: 6 },
          { row: 1, col: 8 },
          { row: 2, col: 8 },
          { row: 4, col: 8 },
          { row: 4, col: 6 },
          { row: 3, col: 5 },
          { row: 3, col: 4 },
          { row: 2, col: 4 },
          { row: 2, col: 3 },
          { row: 2, col: 4 },
          { row: 2, col: 5 },
          { row: 2, col: 6 },
        ],
      },
      3: {
        targetPct: 60,
        guardSpeedMs: 480,
        guardIcon: "🦉",
        targetCells: ["0,8", "2,5", "5,8"],
        obstacles: new Map([
          ["0,2", "🌲"],
          ["1,2", "🪵"],
          ["3,1", "🌲"],
          ["3,2", "🍄"],
          ["1,4", "🌲"],
          ["2,4", "🪵"],
          ["4,4", "🌲"],
          ["5,4", "🪵"],
          ["0,6", "🌲"],
          ["1,6", "🌲"],
          ["3,6", "🪵"],
          ["4,7", "🍄"],
          ["2,8", "🌲"],
        ]),
        decorMap: new Map([
          ["0,8", "✨"],
          ["2,5", "✨"],
          ["5,8", "✨"],
          ["0,0", "🌿"],
          ["5,0", "🌱"],
        ]),
        guardPath: [
          { row: 0, col: 5 },
          { row: 1, col: 5 },
          { row: 2, col: 5 },
          { row: 3, col: 5 },
          { row: 4, col: 5 },
          { row: 4, col: 6 },
          { row: 4, col: 5 },
          { row: 3, col: 5 },
          { row: 2, col: 5 },
          { row: 1, col: 5 },
        ],
      },
    };

    const getConfig = () => levelConfigs[currentLevel] || levelConfigs[1];

    const updateHud = () => {
      if (hudPosition) {
        hudPosition.textContent = `Row ${playerPos.row + 1}, Col ${playerPos.col + 1}`;
      }
      if (hudTerritory) {
        const count = capturedCells.size;
        const pct = Math.round((count / totalCells) * 100);

        if (currentLevel === 2) {
          const obs = getConfig().obstacles;
          let leftTotal = 0;
          let leftCap = 0;
          let rightTotal = 0;
          let rightCap = 0;
          for (let r = 0; r < rows; r += 1) {
            for (let c = 0; c < cols; c += 1) {
              const k = `${r},${c}`;
              if (obs.has(k)) continue;
              if (c < 4) {
                leftTotal += 1;
                if (capturedCells.has(k)) leftCap += 1;
              } else if (c > 4) {
                rightTotal += 1;
                if (capturedCells.has(k)) rightCap += 1;
              }
            }
          }
          const leftPct = leftTotal ? Math.round((leftCap / leftTotal) * 100) : 0;
          const rightPct = rightTotal ? Math.round((rightCap / rightTotal) * 100) : 0;
          hudTerritory.textContent = `Left: ${leftPct}% | Right: ${rightPct}%`;

          if (leftPct >= 60 && rightPct >= 60 && !isGameOver) {
            isGameOver = true;
            completedLevels.add(2);
            unlockedLevels.add(3);
            localStorage.setItem(COMPLETED_KEY, JSON.stringify([...completedLevels]));
            localStorage.setItem(STORAGE_KEY, JSON.stringify([...unlockedLevels]));
            syncLevelCardsUI();
            if (victoryTitle) victoryTitle.textContent = "Split Garden Mastered!";
            if (finalScoreText) {
              finalScoreText.textContent = `Final Score: ${count * 150} (Left ${leftPct}% | Right ${rightPct}%)`;
            }
            if (nextLevelBtn) nextLevelBtn.hidden = false;
            if (returnMapBtn) returnMapBtn.hidden = false;
            if (levelCompleteOverlay) levelCompleteOverlay.hidden = false;
          }
        } else if (currentLevel === 3) {
          const targets = getConfig().targetCells || [];
          const capturedTargets = targets.filter((k) => capturedCells.has(k)).length;
          hudTerritory.textContent = `Glades: ${capturedTargets}/${targets.length} | ${pct}%`;

          if (capturedTargets === targets.length && pct >= getConfig().targetPct && !isGameOver) {
            isGameOver = true;
            completedLevels.add(3);
            unlockedLevels.add(4);
            localStorage.setItem(COMPLETED_KEY, JSON.stringify([...completedLevels]));
            localStorage.setItem(STORAGE_KEY, JSON.stringify([...unlockedLevels]));
            syncLevelCardsUI();
            if (victoryTitle) victoryTitle.textContent = "Forest Maze Conquered!";
            if (finalScoreText) {
              finalScoreText.textContent = `Final Score: ${count * 200} (All 3 Glades | ${pct}%)`;
            }
            if (nextLevelBtn) nextLevelBtn.hidden = false;
            if (returnMapBtn) returnMapBtn.hidden = false;
            if (levelCompleteOverlay) levelCompleteOverlay.hidden = false;
          }
        } else {
          hudTerritory.textContent = `${pct}% (${count}/${totalCells})`;
        }

        if ((currentLevel === 1 || currentLevel >= 4) && pct >= getConfig().targetPct && !isGameOver) {
          isGameOver = true;
          completedLevels.add(currentLevel);
          localStorage.setItem(COMPLETED_KEY, JSON.stringify([...completedLevels]));
          if (currentLevel === 1) {
            [1, 2, 3, 4, 5].forEach((lvl) => unlockedLevels.add(lvl));
          } else if (currentLevel < 5) {
            unlockedLevels.add(currentLevel + 1);
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify([...unlockedLevels]));
          syncLevelCardsUI();
          if (victoryTitle) victoryTitle.textContent = "Level Completed!";
          if (finalScoreText) {
            finalScoreText.textContent = `Final Score: ${count * 100} (${pct}% Captured)`;
          }
          if (nextLevelBtn) nextLevelBtn.hidden = currentLevel >= 5;
          if (returnMapBtn) returnMapBtn.hidden = false;
          if (levelCompleteOverlay) {
            levelCompleteOverlay.hidden = false;
          }
        }
      }
    };

    const captureEnclosedAreas = () => {
      // Promote all trail cells to captured
      trailCells.forEach((key) => {
        capturedCells.add(key);
        const [r, c] = key.split(",").map(Number);
        cells[r]?.[c]?.classList.remove("is-trail");
        cells[r]?.[c]?.classList.add("is-captured");
      });
      trailCells.clear();

      // Flood-fill from grid edges to find uncaptured cells that are NOT enclosed
      const obstacles = getConfig().obstacles;
      const isBlocked = (k) => capturedCells.has(k) || obstacles.has(k);
      const reachableFromEdge = new Set();
      const queue = [];

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const isEdge = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
          const key = `${r},${c}`;
          if (isEdge && !isBlocked(key)) {
            reachableFromEdge.add(key);
            queue.push([r, c]);
          }
        }
      }

      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];

      while (queue.length > 0) {
        const [r, c] = queue.shift();
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          const nKey = `${nr},${nc}`;
          if (
            nr >= 0 &&
            nr < rows &&
            nc >= 0 &&
            nc < cols &&
            !isBlocked(nKey) &&
            !reachableFromEdge.has(nKey)
          ) {
            reachableFromEdge.add(nKey);
            queue.push([nr, nc]);
          }
        }
      }

      // Any uncaptured, non-obstacle cell not reachable from the edge is enclosed -> capture it
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const key = `${r},${c}`;
          if (!isBlocked(key) && !reachableFromEdge.has(key)) {
            capturedCells.add(key);
            cells[r]?.[c]?.classList.add("is-captured");
          }
        }
      }
    };

    const renderPlayerCell = (r, c, isActive) => {
      const cell = cells[r]?.[c];
      if (!cell) return;
      const key = `${r},${c}`;
      if (isActive) {
        if (capturedCells.has(key)) {
          if (trailCells.size > 0) {
            captureEnclosedAreas();
          }
          cell.classList.add("is-captured");
        } else {
          trailCells.add(key);
          cell.classList.add("is-trail");
        }
        cell.classList.add("is-player-start");
        cell.textContent = "🧭";
        cell.setAttribute("aria-label", "Player current position");
      } else {
        cell.classList.remove("is-player-start");
        cell.removeAttribute("aria-label");
        cell.textContent =
          getConfig().obstacles.get(key) || getConfig().decorMap.get(key) || "";
      }
      updateHud();
    };

    for (let r = 0; r < rows; r += 1) {
      cells[r] = [];
      for (let c = 0; c < cols; c += 1) {
        const cell = document.createElement("div");
        cell.className = "grid-cell";
        cell.setAttribute("role", "gridcell");

        if (getConfig().decorMap.has(`${r},${c}`)) {
          cell.classList.add("is-decor");
        }

        cells[r][c] = cell;
        gameGrid.appendChild(cell);
        renderPlayerCell(r, c, r === playerPos.row && c === playerPos.col);
      }
    }

    window.addEventListener("keydown", (event) => {
      if (!gameScreen || gameScreen.hidden || isGameOver) return;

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

      if (
        nextRow < 0 ||
        nextRow >= rows ||
        nextCol < 0 ||
        nextCol >= cols ||
        getConfig().obstacles.has(`${nextRow},${nextCol}`)
      ) {
        return;
      }

      renderPlayerCell(playerPos.row, playerPos.col, false);
      playerPos.row = nextRow;
      playerPos.col = nextCol;
      renderPlayerCell(playerPos.row, playerPos.col, true);
      checkGuardProximity();
    });

    // Simple patrolling guard moving between fixed positions
    let guardIndex = 0;

    const renderGuardCell = (pos, isActive) => {
      const cell = cells[pos.row]?.[pos.col];
      if (!cell) return;
      const key = `${pos.row},${pos.col}`;
      if (isActive) {
        cell.classList.add("is-guard");
        cell.textContent = getConfig().guardIcon || "🪲";
      } else {
        cell.classList.remove("is-guard");
        if (pos.row === playerPos.row && pos.col === playerPos.col) {
          cell.textContent = "🧭";
        } else {
          cell.textContent =
            getConfig().obstacles.get(key) || getConfig().decorMap.get(key) || "";
        }
      }
    };

    const checkGuardProximity = () => {
      const guardPath = getConfig().guardPath;
      const g = guardPath[guardIndex % guardPath.length];
      const dist = Math.abs(playerPos.row - g.row) + Math.abs(playerPos.col - g.col);

      if (dist === 0) {
        isGameOver = true;
        if (gameOverOverlay) {
          gameOverOverlay.hidden = false;
        }
        return;
      }

      if (guardWarning) {
        if (dist <= 2) {
          guardWarning.textContent = "⚠️ Guard nearby! Keep your distance.";
          guardWarning.classList.add("is-visible");
        } else {
          guardWarning.textContent = "";
          guardWarning.classList.remove("is-visible");
        }
      }
    };

    let guardTimer = null;
    const startGuardPatrol = () => {
      if (guardTimer) clearInterval(guardTimer);
      guardTimer = setInterval(() => {
        if (!gameScreen || gameScreen.hidden || isGameOver) return;
        const guardPath = getConfig().guardPath;
        renderGuardCell(guardPath[guardIndex % guardPath.length], false);
        guardIndex = (guardIndex + 1) % guardPath.length;
        renderGuardCell(guardPath[guardIndex], true);
        checkGuardProximity();
      }, getConfig().guardSpeedMs);
    };

    renderGuardCell(getConfig().guardPath[guardIndex], true);
    startGuardPatrol();

    const resetBoard = () => {
      isGameOver = false;
      if (gameOverOverlay) gameOverOverlay.hidden = true;
      if (levelCompleteOverlay) levelCompleteOverlay.hidden = true;
      if (guardWarning) {
        guardWarning.textContent = "";
        guardWarning.classList.remove("is-visible");
      }
      capturedCells.clear();
      trailCells.clear();
      gameGrid.classList.toggle("theme-level-2", currentLevel === 2);
      gameGrid.classList.toggle("theme-level-3", currentLevel === 3);
      const cfg = getConfig();
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const cell = cells[r][c];
          const key = `${r},${c}`;
          cell.classList.remove("is-captured", "is-trail", "is-player-start", "is-guard", "is-obstacle", "is-decor");
          if (cfg.obstacles.has(key)) {
            cell.classList.add("is-obstacle");
            cell.textContent = cfg.obstacles.get(key);
          } else {
            if (cfg.decorMap.has(key)) cell.classList.add("is-decor");
            cell.textContent = cfg.decorMap.get(key) || "";
          }
        }
      }
      playerPos.row = 2;
      playerPos.col = 1;
      capturedCells.add(`${playerPos.row},${playerPos.col}`);
      renderPlayerCell(playerPos.row, playerPos.col, true);
      guardIndex = 0;
      renderGuardCell(cfg.guardPath[guardIndex], true);
      startGuardPatrol();
    };

    if (retryBtn) {
      retryBtn.addEventListener("click", resetBoard);
    }

    if (returnMapBtn) {
      returnMapBtn.addEventListener("click", () => {
        resetBoard();
        document.querySelector(".level-grid")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    if (nextLevelBtn) {
      nextLevelBtn.addEventListener("click", () => {
        const nextLvl = Math.min(5, currentLevel + 1);
        if (!unlockedLevels.has(nextLvl)) return;
        currentLevel = nextLvl;
        let nextName = `Level ${nextLvl}`;
        levelCards.forEach((c) => {
          const isMatch = Number(c.dataset.level) === nextLvl;
          c.classList.toggle("is-selected", isMatch);
          if (isMatch) {
            nextName = c.querySelector(".level-name")?.textContent || nextName;
          }
        });
        if (hudLevel) {
          hudLevel.textContent = `Level ${nextLvl}: ${nextName}`;
        }
        if (levelStatus) {
          levelStatus.textContent = `Prepared: ${nextName}`;
          levelStatus.classList.add("is-visible");
        }
        resetBoard();
      });
    }
  }
})();
