(() => {
  const startScreen = document.getElementById("startScreen");
  const levelSelectScreen = document.getElementById("levelSelectScreen");
  const gameScreen = document.getElementById("gameScreen");
  const startBtn = document.getElementById("startBtn");
  const backHomeBtn = document.getElementById("backHomeBtn");
  const backToLevelsBtn = document.getElementById("backToLevelsBtn");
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
  const allLevelsStatus = document.getElementById("allLevelsStatus");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const returnMapBtn = document.getElementById("returnMapBtn");
  const forestMazeScreen = document.getElementById("forestMazeScreen");
  const forestMazeGrid = document.getElementById("forestMazeGrid");
  const forestPlayerPos = document.getElementById("forestPlayerPos");
  const forestTimer = document.getElementById("forestTimer");
  const forestKeys = document.getElementById("forestKeys");
  const forestScore = document.getElementById("forestScore");
  const forestStatus = document.getElementById("forestStatus");
  const forestOverlay = document.getElementById("forestOverlay");
  const forestOverlayTitle = document.getElementById("forestOverlayTitle");
  const forestOverlayDesc = document.getElementById("forestOverlayDesc");
  const forestRetryBtn = document.getElementById("forestRetryBtn");
  const forestNextBtn = document.getElementById("forestNextBtn");
  const forestBackBtn = document.getElementById("forestBackBtn");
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

  if (startBtn && startScreen && levelSelectScreen) {
    startBtn.addEventListener("click", () => {
      startScreen.hidden = true;
      levelSelectScreen.hidden = false;
      if (statusNote) {
        statusNote.textContent = "";
        statusNote.classList.remove("is-visible");
      }
      window.dispatchEvent(new CustomEvent("herbarium:start"));
    });
  }

  if (backHomeBtn && startScreen && levelSelectScreen) {
    backHomeBtn.addEventListener("click", () => {
      levelSelectScreen.hidden = true;
      startScreen.hidden = false;
    });
  }

  if (backToLevelsBtn && gameScreen && levelSelectScreen) {
    backToLevelsBtn.addEventListener("click", () => {
      gameScreen.hidden = true;
      levelSelectScreen.hidden = false;
    });
  }

  const STORAGE_KEY = "herbarium_unlocked_levels";
  const COMPLETED_KEY = "herbarium_completed_levels";
  const savedLevels = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[1,2,3,4,5]");
  const savedCompleted = JSON.parse(localStorage.getItem(COMPLETED_KEY) || "[]");
  const unlockedLevels = new Set(Array.isArray(savedLevels) && savedLevels.length ? savedLevels : [1, 2, 3, 4, 5]);
  [1, 2, 3, 4, 5].forEach((lvl) => unlockedLevels.add(lvl));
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
      if (lvl === 3 && forestMazeScreen && levelSelectScreen) {
        levelSelectScreen.hidden = true;
        forestMazeScreen.hidden = false;
        if (typeof resetForestMaze === "function") resetForestMaze();
        return;
      }
      if (levelSelectScreen && gameScreen) {
        levelSelectScreen.hidden = true;
        gameScreen.hidden = false;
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
          ["0,2", "🪨"],
          ["1,2", "🪵"],
          ["3,1", "🌳"],
          ["3,2", "🪨"],
          ["1,4", "🌵"],
          ["2,4", "🪵"],
          ["4,4", "🌳"],
          ["5,4", "🪨"],
          ["0,6", "🌳"],
          ["1,6", "🪵"],
          ["3,6", "🌵"],
          ["4,7", "🪨"],
          ["2,8", "🌳"],
          ["4,1", "🪵"],
          ["5,2", "🌵"],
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
          if (victoryTitle) {
            victoryTitle.textContent =
              currentLevel === 5 ? "🌿 Royal Herbarium Mastered! 🌿" : "Level Completed!";
          }
          if (finalScoreText) {
            finalScoreText.textContent = `Final Score: ${count * (currentLevel === 5 ? 250 : 100)} (${pct}% Captured)`;
          }
          if (allLevelsStatus) {
            allLevelsStatus.hidden = currentLevel !== 5;
            if (currentLevel === 5) {
              allLevelsStatus.textContent = `All-Level Completion: ${completedLevels.size} / 5 Levels Completed`;
            }
          }
          if (nextLevelBtn) nextLevelBtn.hidden = currentLevel >= 5;
          if (playAgainBtn) playAgainBtn.hidden = currentLevel !== 5;
          if (returnMapBtn) returnMapBtn.hidden = false;
          if (levelCompleteOverlay) {
            levelCompleteOverlay.classList.toggle("is-grand-victory", currentLevel === 5);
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

    if (playAgainBtn) {
      playAgainBtn.addEventListener("click", resetBoard);
    }

    if (returnMapBtn) {
      returnMapBtn.addEventListener("click", () => {
        if (gameScreen) gameScreen.hidden = true;
        if (levelSelectScreen) levelSelectScreen.hidden = false;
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
        if (lvl === 3 && forestMazeScreen && gameScreen) {
          gameScreen.hidden = true;
          forestMazeScreen.hidden = false;
          if (typeof resetForestMaze === "function") resetForestMaze();
          return;
        }
        resetBoard();
      });
    }
  }

  // Separate Level 3: Forest Maze Guardian Chase Screen
  let resetForestMaze = null;
  if (forestMazeGrid && forestMazeScreen) {
    const fRows = 6;
    const fCols = 10;
    const fExit = { row: 5, col: 9 };
    const fObstacles = new Map([
      ["0,2", "🪨"],
      ["1,2", "🪵"],
      ["3,1", "🌳"],
      ["3,2", "🪨"],
      ["1,4", "🌵"],
      ["2,4", "🪵"],
      ["4,4", "🌳"],
      ["5,4", "🪨"],
      ["0,6", "🌳"],
      ["1,6", "🪵"],
      ["3,6", "🌵"],
      ["4,7", "🪨"],
      ["2,8", "🌳"],
      ["4,1", "🪵"],
      ["5,2", "🌵"],
    ]);

    const fCells = [];
    const fPlayer = { row: 0, col: 0 };
    const fGuard = { row: 2, col: 6 };
    const fSafeZones = new Set(["2,1", "4,6"]);
    const fHiddenPaths = new Set(["0,4", "5,6"]);
    const fKeyLocations = ["0,5", "4,2"];
    const fCollectedKeys = new Set();
    let fEnded = false;
    let fSeconds = 0;

    const getForestScore = () => Math.max(500, 2000 - fSeconds * 40);

    for (let r = 0; r < fRows; r += 1) {
      fCells[r] = [];
      for (let c = 0; c < fCols; c += 1) {
        const cell = document.createElement("div");
        cell.className = "grid-cell";
        const key = `${r},${c}`;
        if (fObstacles.has(key)) {
          cell.classList.add("is-obstacle");
          cell.textContent = fObstacles.get(key);
        } else if (fSafeZones.has(key)) {
          cell.classList.add("is-safe-zone");
        } else if (fHiddenPaths.has(key)) {
          cell.classList.add("is-hidden-path");
        } else if (r === fExit.row && c === fExit.col) {
          cell.classList.add("is-exit");
          cell.textContent = "🔒";
        }
        fCells[r][c] = cell;
        forestMazeGrid.appendChild(cell);
      }
    }

    const renderForestEntities = () => {
      for (let r = 0; r < fRows; r += 1) {
        for (let c = 0; c < fCols; c += 1) {
          const cell = fCells[r][c];
          const key = `${r},${c}`;
          cell.classList.remove("is-player-start", "is-guard");
          if (r === fPlayer.row && c === fPlayer.col) {
            cell.classList.add("is-player-start");
            cell.textContent = "🧭";
          } else if (r === fGuard.row && c === fGuard.col) {
            cell.classList.add("is-guard");
            cell.textContent = "🦉";
          } else if (fObstacles.has(key)) {
            cell.textContent = fObstacles.get(key);
          } else if (fKeyLocations.includes(key) && !fCollectedKeys.has(key)) {
            cell.textContent = "🗝️";
          } else if (fSafeZones.has(key)) {
            cell.textContent = "🛡️";
          } else if (fHiddenPaths.has(key)) {
            cell.textContent = "🌫️";
          } else if (r === fExit.row && c === fExit.col) {
            cell.textContent = fCollectedKeys.size === fKeyLocations.length ? "🚪" : "🔒";
          } else {
            cell.textContent = "";
          }
        }
      }
      if (forestKeys) {
        forestKeys.textContent = `${fCollectedKeys.size} / ${fKeyLocations.length}`;
      }
      if (forestPlayerPos) {
        forestPlayerPos.textContent = `Row ${fPlayer.row + 1}, Col ${fPlayer.col + 1}`;
      }
    };

    const checkForestOutcome = () => {
      const pKey = `${fPlayer.row},${fPlayer.col}`;
      if (fKeyLocations.includes(pKey) && !fCollectedKeys.has(pKey)) {
        fCollectedKeys.add(pKey);
        if (forestStatus) {
          forestStatus.textContent =
            fCollectedKeys.size === fKeyLocations.length
              ? "🔓 Exit Gate unlocked! Head to (6, 10)!"
              : "🗝️ Key collected! Find the remaining key.";
          forestStatus.classList.add("is-visible");
        }
        renderForestEntities();
      }

      if (
        fPlayer.row === fExit.row &&
        fPlayer.col === fExit.col &&
        fCollectedKeys.size === fKeyLocations.length
      ) {
        fEnded = true;
        completedLevels.add(3);
        unlockedLevels.add(4);
        localStorage.setItem(COMPLETED_KEY, JSON.stringify([...completedLevels]));
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...unlockedLevels]));
        syncLevelCardsUI();
        if (forestOverlayTitle) {
          forestOverlayTitle.textContent = "Escaped the Forest Maze!";
          forestOverlayTitle.classList.add("victory-title");
        }
        if (forestOverlayDesc) {
          forestOverlayDesc.textContent = `Time: ${fSeconds}s | Final Score: ${getForestScore()}`;
        }
        if (forestRetryBtn) forestRetryBtn.hidden = true;
        if (forestNextBtn) forestNextBtn.hidden = false;
        if (forestOverlay) forestOverlay.hidden = false;
      } else if (
        fPlayer.row === fGuard.row &&
        fPlayer.col === fGuard.col &&
        !fSafeZones.has(pKey)
      ) {
        fEnded = true;
        if (forestOverlayTitle) {
          forestOverlayTitle.textContent = "Caught!";
          forestOverlayTitle.classList.remove("victory-title");
        }
        if (forestOverlayDesc) forestOverlayDesc.textContent = "The Forest Guardian caught you!";
        if (forestRetryBtn) forestRetryBtn.hidden = false;
        if (forestNextBtn) forestNextBtn.hidden = true;
        if (forestOverlay) forestOverlay.hidden = false;
      }
    };

    resetForestMaze = () => {
      fEnded = false;
      fSeconds = 0;
      fCollectedKeys.clear();
      fPlayer.row = 0;
      fPlayer.col = 0;
      fGuard.row = 2;
      fGuard.col = 6;
      if (forestTimer) forestTimer.textContent = "0s";
      if (forestScore) forestScore.textContent = "2000";
      if (forestOverlay) forestOverlay.hidden = true;
      if (forestStatus) {
        forestStatus.textContent = "";
        forestStatus.classList.remove("is-visible");
      }
      renderForestEntities();
    };

    window.addEventListener("keydown", (event) => {
      if (forestMazeScreen.hidden || fEnded) return;
      const moves = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      };
      const d = moves[event.key];
      if (!d) return;
      event.preventDefault();
      const nr = fPlayer.row + d[0];
      const nc = fPlayer.col + d[1];
      if (nr < 0 || nr >= fRows || nc < 0 || nc >= fCols || fObstacles.has(`${nr},${nc}`)) return;
      fPlayer.row = nr;
      fPlayer.col = nc;
      renderForestEntities();
      checkForestOutcome();
    });

    // 1-second timer & live score update for Level 3
    setInterval(() => {
      if (forestMazeScreen.hidden || fEnded) return;
      fSeconds += 1;
      if (forestTimer) forestTimer.textContent = `${fSeconds}s`;
      if (forestScore) forestScore.textContent = String(getForestScore());
    }, 1000);

    // Guardian intelligently chases the player using BFS shortest-path around obstacles
    const getNextGuardianStep = () => {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      const startKey = `${fGuard.row},${fGuard.col}`;
      const targetKey = `${fPlayer.row},${fPlayer.col}`;
      if (startKey === targetKey) return { row: fGuard.row, col: fGuard.col };

      const queue = [[fGuard.row, fGuard.col, null]];
      const visited = new Set([startKey]);

      while (queue.length > 0) {
        const [r, c, firstStep] = queue.shift();
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          const nKey = `${nr},${nc}`;
          if (
            nr >= 0 &&
            nr < fRows &&
            nc >= 0 &&
            nc < fCols &&
            !fObstacles.has(nKey) &&
            !fSafeZones.has(nKey) &&
            !fHiddenPaths.has(nKey) &&
            !visited.has(nKey)
          ) {
            const step = firstStep || { row: nr, col: nc };
            if (nKey === targetKey) return step;
            visited.add(nKey);
            queue.push([nr, nc, step]);
          }
        }
      }
      return { row: fGuard.row, col: fGuard.col };
    };

    setInterval(() => {
      if (forestMazeScreen.hidden || fEnded) return;
      const next = getNextGuardianStep();
      fGuard.row = next.row;
      fGuard.col = next.col;
      renderForestEntities();
      checkForestOutcome();
    }, 600);

    if (forestRetryBtn) forestRetryBtn.addEventListener("click", resetForestMaze);
    if (forestBackBtn) {
      forestBackBtn.addEventListener("click", () => {
        forestMazeScreen.hidden = true;
        if (levelSelectScreen) levelSelectScreen.hidden = false;
      });
    }
    if (forestNextBtn) {
      forestNextBtn.addEventListener("click", () => {
        forestMazeScreen.hidden = true;
        if (gameScreen) gameScreen.hidden = false;
        currentLevel = 4;
        levelCards.forEach((c) => c.classList.toggle("is-selected", Number(c.dataset.level) === 4));
        if (hudLevel) hudLevel.textContent = "Level 4: Orchid Pavilion";
        if (typeof resetBoard === "function") resetBoard();
      });
    }
  }
})();
