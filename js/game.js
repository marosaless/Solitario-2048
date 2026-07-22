class Solitaire2048Game{
    constructor(maxRows= 8){
        this.maxRows = maxRows;
        this.maxDiscards = 2;
        this.columns=[[], [], [], []];
        this.reset();
    }

    reset(){
        this.score=0;
        this.discardsUsed=0;
        this.gameOver=false;
        this.columns=[[], [], [], []];
        this.currentCard = this.generateRandomCard();
    }

    generateRandomCard(){
        const values = [2, 4, 8, 16, 32];
        const randomIndex = Math.floor(Math.random() * values.length);
        return values[randomIndex];
    }

    // Descartar la carta actual
    discardCard() {
        if (this.discardsUsed >= this.maxDiscards || this.gameOver) {
            return false;
        }
        this.discardsUsed++;
        this.currentCard = this.generateRandomCard();
        this.checkGameOver();
        return true;
    }

    async playTurn(columnIndex, onStepRender){
        if (this.gameOver) return false;

        const column = this.columns[columnIndex];

        if (column.length >= this.maxRows) {
            return false; // Column is full
        }
        //insertar carta
        column.push(this.currentCard);

        this.currentCard = this.generateRandomCard();

        if (onStepRender) await onStepRender();
        
        await this.resolveMerges(columnIndex, onStepRender);

        await this.check2048Clear(columnIndex, onStepRender);

        this.checkGameOver();

        return true;
    }

    async resolveMerges(columnIndex, onStepRender){
        const col = this.columns[columnIndex];

        if (col.length < 2) return;

        const topIndex = col.length - 1;
        const topValue = col[topIndex];
        const underValue = col[topIndex - 1];

        // Si la carta superior tiene el mismo valor que la de abajo
        if (topValue === underValue) {

            await new Promise(res => setTimeout(res, 250));
            col.pop(); // Quitamos la superior
            const newValue = topValue * 2;
            col[col.length - 1] = newValue; // Fusionamos
            this.score += newValue;

            if(onStepRender) await onStepRender();

            // RECURSIÓN: Se vuelve a evaluar por si desencadena otra fusión abajo
            await this.resolveMerges(columnIndex, onStepRender);
        }
    }

    async check2048Clear(columnIndex, onStepRender) {
    const col = this.columns[columnIndex];
        if (col.length > 0 && col[col.length - 1] === 2048) {
            await new Promise(res => setTimeout(res, 250));
            this.columns[columnIndex] = []; // Limpia la columna completa
            this.score += 2048;
            if(onStepRender) await onStepRender();
        }
    }

    checkGameOver(){
        const isFull = this.columns.every(col => col.length >= this.maxRows);
        if (isFull) {
            this.gameOver = true;
        }
    }


}