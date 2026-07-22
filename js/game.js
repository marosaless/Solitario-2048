class Solitaire2048Game{
    constructor(maxRows= 8){
        this.maxRows = maxRows;
        this.column=[[], [], [], []];
        this.reset();
    }

    reset(){
        this.score=0;
        this.gameOver=false;
        this.column=[[], [], [], []];
        this.currentCard = this.generateRandomCard();
    }

    generateRandomCard(){
        const values = [2, 4, 8, 16, 32];
        const randomIndex = Math.floor(Math.random() * values.length);
        return values[randomIndex];
    }

    playTurn(columnIndex){
        if (this.gameOver) return false;

        const column = this.column[columnIndex];

        if (column.length >= this.maxRows) {
            return false; // Column is full
        }
        //insertar carta
        column.push(this.currentCard);

        //fusionar cartas
        this.resolveMerges(columnIndex);

        //comprobar si se ha alcanzado 2048
        this.check2048Clear(columnIndex);

        //comprobar si se han llenado las columnas
        this.checkGameOver();

        //siguiente carta
        if(!this.gameOver){
            this.currentCard = this.generateRandomCard();
        }
        return true;
    }

    resolveMerges(columnIndex){
        const col = this.column[columnIndex];

        if (col.length < 2) return;

        const topIndex = col.length - 1;
        const topValue = col[topIndex];
        const underValue = col[topIndex - 1];

        // Si la carta superior tiene el mismo valor que la de abajo
        if (topValue === underValue) {
            col.pop(); // Quitamos la superior
            const newValue = topValue * 2;
            col[col.length - 1] = newValue; // Fusionamos
            this.score += newValue;

            // RECURSIÓN: Se vuelve a evaluar por si desencadena otra fusión abajo
            this.resolveMerges(columnIndex);
        }
    }

    check2048Clear(columnIndex) {
    const col = this.column[columnIndex];
        if (col.length > 0 && col[col.length - 1] === 2048) {
            this.column[columnIndex] = []; // Limpia la columna completa
            this.score += 2048;
        }
    }

    checkGameOver(){
        const isFull = this.column.every(col => col.length >= this.maxRows);
        if (isFull) {
            this.gameOver = true;
        }
    }


}