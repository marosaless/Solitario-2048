document.addEventListener("DOMContentLoaded", () => {
  const game = new Solitaire2048Game(8);

  // Referencias a los elementos del DOM
  const scoreEl = document.getElementById("score");
  const nextCardEl = document.getElementById("next-card");
  const restartBtn = document.getElementById("restart-btn");
  const columnEls = document.querySelectorAll(".column");
  const discardSlot = document.getElementById("discard-slot");
  const discardCountEl = document.getElementById("discard-count");

  // FUNCIÓN PRINCIPAL DE DIBUJO / RENDERIZADO
  function render() {
    // 1. Actualizar puntuación
    if (scoreEl) scoreEl.textContent = game.score;

    // 2. Actualizar carta siguiente / actual en el mazo
    if (nextCardEl) {
        nextCardEl.textContent = game.currentCard;

        nextCardEl.className = 'card'; 
        nextCardEl.classList.add(`card-${game.currentCard}`);
        nextCardEl.setAttribute("draggable", "true");
    }

    // 3. Actualizar la casilla de descarte
    if (discardCountEl) discardCountEl.textContent = `${game.discardsUsed}/2`;
    if (discardSlot) {
      discardSlot.className = `discard-slot card-discard-${game.discardsUsed}`;
    }

    // 4. Dibujar las cartas en cada columna
    columnEls.forEach((colEl, colIndex) => {
      colEl.innerHTML = ""; // Limpiamos la columna antes de re-dibujar

      // Leemos el arreglo de la columna actual
      const cardsData = game.columns ? game.columns[colIndex] : [];

      if (cardsData && cardsData.length > 0) {
        cardsData.forEach(value => {
          const cardDiv = document.createElement("div");
          // Es fundamental aplicar las clases 'card' y 'card-VALOR'
          cardDiv.className = `card card-${value}`;
          cardDiv.textContent = value;
          cardDiv.setAttribute("draggable", "false"); // Cartas del tablero no se arrastran
          colEl.appendChild(cardDiv);
        });
      }
    });

    // 5. Alerta de Game Over
    if (game.gameOver) {
      setTimeout(() => alert("¡Juego Terminado! No hay más movimientos."), 100);
    }
  }

  // --- CONFIGURACIÓN DRAG & DROP ---

  // A. Eventos de la carta a arrastrar (Mazo)
  nextCardEl.addEventListener("dragstart", (e) => {
    nextCardEl.classList.add("dragging");
    e.dataTransfer.setData("text/plain", "card");
    e.dataTransfer.effectAllowed = "move";
  });

  nextCardEl.addEventListener("dragend", () => {
    nextCardEl.classList.remove("dragging");
  });

  // B. Eventos en las Columnas
  columnEls.forEach((colEl) => {
    colEl.addEventListener("dragover", (e) => {
      e.preventDefault(); // Permitir el Drop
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

      // Jugamos el turno pasando la función render para que dibuje las fusiones paso a paso
      const played = await game.playTurn(colIndex, async () => {
        render();
      });

      // Forzamos un render final tras resolver todo
      render();

      if (!played) {
        alert("Esta columna ya alcanzó el número máximo de cartas.");
      }
    });
  });

  // C. Evento en la casilla de Descarte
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
      alert("Ya consumiste tus 2 opciones de descarte.");
    }
  });

  // D. Botón Reiniciar
  restartBtn.addEventListener("click", () => {
    game.reset();
    render();
  });

  // Render inicial al cargar la página
  render();
});