document.addEventListener("DOMContentLoaded", () => {
  const game = new Solitaire2048Game(8);

  // Referencias DOM
  const scoreEl = document.getElementById("score");
  const nextCardEl = document.getElementById("next-card");
  const restartBtn = document.getElementById("restart-btn");
  const columnEls = document.querySelectorAll(".column");
  const discardSlot = document.getElementById("discard-slot");
  const discardCountEl = document.getElementById("discard-count");

  // FUNCIÓN PRINCIPAL DE RENDERIZADO
  function render() {
    // 1. Puntuación
    if (scoreEl) scoreEl.textContent = game.score;

    // 2. Carta siguiente / Mazo
    if (nextCardEl) {
      nextCardEl.textContent = game.currentCard;
      nextCardEl.className = `card card-${game.currentCard}`;
      nextCardEl.setAttribute("draggable", "true");
    }

    // 3. Casilla de descarte
    if (discardCountEl) discardCountEl.textContent = `${game.discardsUsed}/2`;
    if (discardSlot) {
      discardSlot.className = `discard-slot card-discard-${game.discardsUsed}`;
    }

    // 4. Dibujar columnas con cartas solapadas RESPONSIVAS
    columnEls.forEach((colEl, colIndex) => {
      colEl.innerHTML = ""; // Limpiamos la columna

      const cardsData = game.columns ? game.columns[colIndex] : [];

      if (cardsData && cardsData.length > 0) {
        // En lugar de px fijos, usamos un porcentaje relativo a la altura de la columna
        // 11% de desplazamiento permite apilar hasta 8 cartas proporcionalmente
        const overlapPercentage = 11; 

        cardsData.forEach((value, index) => {
          const cardDiv = document.createElement("div");
          cardDiv.className = `card card-${value}`;
          cardDiv.textContent = value;
          cardDiv.setAttribute("draggable", "false");

          // Posicionamiento responsivo usando %
          cardDiv.style.position = "absolute";
          cardDiv.style.top = `${index * overlapPercentage}%`;
          cardDiv.style.zIndex = index + 1;

          colEl.appendChild(cardDiv);
        });
      }
    });

    // 5. Game Over
    if (game.gameOver) {
      setTimeout(() => alert("¡Juego Terminado! No hay más movimientos."), 100);
    }
  }

  // --- CONTROLES DRAG & DROP ---

  // Carta del mazo
  if (nextCardEl) {
    nextCardEl.addEventListener("dragstart", (e) => {
      nextCardEl.classList.add("dragging");
      e.dataTransfer.setData("text/plain", "card");
      e.dataTransfer.effectAllowed = "move";
    });

    nextCardEl.addEventListener("dragend", () => {
      nextCardEl.classList.remove("dragging");
    });
  }

  // Columnas del tablero
  columnEls.forEach((colEl) => {
    colEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      colEl.classList.add("drag-over");
    });

    colEl.addEventListener("dragleave", () => {
      colEl.classList.remove("drag-over");
    });

    colEl.addEventListener("drop", async (e) => {
      e.preventDefault();
      colEl.classList.remove("drag-over");

      const colIndexAttr = colEl.getAttribute("data-col");
      const colIndex = parseInt(colIndexAttr, 10);

      if (isNaN(colIndex)) return;

      const played = await game.playTurn(colIndex, async () => {
        render();
      });

      render();

      if (!played) {
        alert("Esta columna ya está llena.");
      }
    });
  });

  // Casilla de descarte
  if (discardSlot) {
    discardSlot.addEventListener("dragover", (e) => {
      if (game.discardsUsed < game.maxDiscards) {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
      }
    });

    discardSlot.addEventListener("drop", (e) => {
      e.preventDefault();
      if (game.discardCard()) {
        render();
      } else {
        alert("Ya usaste tus 2 descartes permitidos.");
      }
    });
  }

  // Botón Reiniciar
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      game.reset();
      render();
    });
  }

  // Render inicial
  render();
});