document.addEventListener("DOMContentLoaded", () => {
  const game = new Solitaire2048Game(8);

  
  const scoreEl = document.getElementById("score");
  const nextCardEl = document.getElementById("next-card");
  const boardEl = document.getElementById("board");
  const restartBtn = document.getElementById("restart-btn");
  const columnEls = document.querySelectorAll(".column");

  function render() {
    
    scoreEl.textContent = game.score;

    
    nextCardEl.textContent = game.currentCard;
    nextCardEl.className = `card card-${game.currentCard}`;

    
    columnEls.forEach((colEl, columnIndex) => {
      colEl.innerHTML = ""; // Limpiar vista previa
      const cardsData = game.column[columnIndex];

      cardsData.forEach(value => {
        const cardDiv = document.createElement("div");
        cardDiv.classList.add("card", `card-${value}`);
        cardDiv.textContent = value;
        colEl.appendChild(cardDiv);
      });
    });

    
    if (game.gameOver) {
      setTimeout(() => alert("¡Juego Terminado! No quedan movimientos."), 100);
    }
  }

  // Evento al hacer clic en las columnas
  boardEl.addEventListener("click", (e) => {
    const colEl = e.target.closest(".column");
    if (!colEl) return;

    const colIndex = parseInt(colEl.getAttribute("data-col"), 10);
    const moved = game.playTurn(colIndex);

    if (moved) {
      render();
    }
  });

  // Evento botón reiniciar
  restartBtn.addEventListener("click", () => {
    game.reset();
    render();
  });

  // Render inicial
  render();
});