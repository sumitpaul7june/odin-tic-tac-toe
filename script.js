
// Gameboard

const gameboard = (function () {
    const board = [];

    function initBoard() {
        board.length = 0;
        board.push(...Array(9).fill(''));
    }

    function update(pos, move) {
        const index = Number(pos) - 1;
        if (index < 0 || index >= board.length) return false;
        if (board[index] !== '') return false;

        board[index] = move;
        return true;
    }

    function checkWinning() {
        const winningIndexes = [
            [0, 1, 2],
            [3, 4, 5],
            [6, 7, 8],
            [0, 3, 6],
            [1, 4, 7],
            [2, 5, 8],
            [0, 4, 8],
            [2, 4, 6],
        ];

        for (const [a, b, c] of winningIndexes) {
            if (board[a] && board[a] === board[b] && board[b] === board[c]) {
                return board[a]; 
            }
        }

        if (board.every(cell => cell !== '')) {
            return 'Draw';
        }

        return null;
    }

    return { initBoard, update, checkWinning };
})();



// Player Factory

const personProto = {
    getMove() {
        return this.move;
    },
    getPlayerName() {
        return this.name;
    }
};

function createPerson(name, move) {
    const person = Object.create(personProto);
    person.name = name;
    person.move = move;
    return person;
}



// Game Controller

const gameController = (function () {
    let players = [];
    let currentPlayer = null;

    function initGame(playerName1, playerName2) {
        const player1 = createPerson(playerName1, 'x');
        const player2 = createPerson(playerName2, 'o');
        players = [player1, player2];
        currentPlayer = players[0];
        gameboard.initBoard();
    }

    function resetGame() {
        players = [];
        currentPlayer = null;
        gameboard.initBoard();
    }

    function shiftTurn() {
        currentPlayer =
            currentPlayer === players[0] ? players[1] : players[0];
    }

    function takeTurn(position) {
        if (!currentPlayer) {
            return { status: 'error' };
        }

        const move = currentPlayer.getMove();
        const success = gameboard.update(position, move);

        if (!success) {
            return { status: 'error' };
        }

        const result = gameboard.checkWinning();

        if (result === 'Draw') {
            return {
                status: 'draw',
                mark: move
            };
        }

        if (result) {
            return {
                status: 'winner',
                winner: currentPlayer.getPlayerName(),
                mark: move
            };
        }

        shiftTurn();

        return {
            status: 'continue',
            mark: move,
            nextPlayer: currentPlayer.getPlayerName()
        };
    }

    return { initGame, resetGame, takeTurn };
})();


// Display Controller

const displayController = (function () {
    const startBtn = document.querySelector('.start-btn');
    const resetBtn = document.querySelector('.reset-btn');
    const form = document.querySelector('form');
    const buttons = document.querySelectorAll('.boxes button');
    const boardContainer = document.querySelector('.tic-tac-toe-container');
    const winnerText = document.querySelector('#winner-text');

    let gameStarted = false;

    // Start Game
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const playerName1 = document.querySelector('#player-one').value;
        const playerName2 = document.querySelector('#player-two').value;

        gameController.initGame(playerName1, playerName2);
        gameStarted = true;
        startBtn.disabled = true;
    });

    // Reset Game
    resetBtn.addEventListener('click', (e) => {
        e.preventDefault();

        form.reset();
        startBtn.disabled = false;
        gameStarted = false;
        winnerText.textContent = '';

        buttons.forEach(btn => {
            btn.textContent = '';
            btn.disabled = false;
        });

        gameController.resetGame();
    });

    // Board Click 
    boardContainer.addEventListener('click', (e) => {
        if (!gameStarted) return;

        const button = e.target.closest('button');
        if (!button || button.disabled) return;

        const box = button.closest('.boxes');
        const position = Number(box.id);

        const result = gameController.takeTurn(position);
        if (result.status === 'error') return;

        button.textContent = result.mark;
        button.disabled = true;

        if (result.status === 'winner') {
            gameStarted = false;
            winnerText.textContent = `${result.status.toUpperCase()} is ${result.winner.toUpperCase()}`;
            
        }

        if (result.status === 'draw') {
            gameStarted = false;
            winnerText.textContent = result.status.toUpperCase();
            
        }
    });
})();
