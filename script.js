// GAMEBOARD CLASS
class Gameboard
{
    #board = [];
    
    initBoard()
    {
        this.#board.length = 0;
        this.#board.push(...Array(9).fill(''));
    }

    update(pos, move)
    {
        const index = Number(pos);

        if (index < 0 || index >= this.#board.length) return false;
        if (this.#board[index] !== '') return false;

        this.#board[index] = move;
        return true;
    }

    checkWinning()
    {
        const winningIndexes =
        [
            [0, 1, 2],
            [3, 4, 5],
            [6, 7, 8],
            [0, 3, 6],
            [1, 4, 7],
            [2, 5, 8],
            [0, 4, 8],
            [2, 4, 6]
        ];

        for (const [a, b, c] of winningIndexes)
        {
            if (this.#board[a] && this.#board[a] === this.#board[b] && this.#board[b] === this.#board[c])
            {
                return this.#board[a];
            }
        }

        if (this.#board.every(cell => cell !== ''))
        {
            return 'Draw';
        }

        return null;
    }


}

// PERSON CLASS
class Person
{
    name;
    move;
    constructor(name, move)
    {
        this.name = name;
        this.move = move;
    }
}



// GAME CONTROLLER
const gameController = (function ()
{
    let players = [];
    let currentPlayer = null;
    const gameboard = new Gameboard();

    function initGame(p1, p2)
    {
       
        players =
        [
            new Person(p1, 'x'),
            new Person(p2, 'o')
        ];

        currentPlayer = players[0];
        gameboard.initBoard();
    }

    function resetGame()
    {
        players = [];
        currentPlayer = null;
        gameboard.initBoard();
    }

    function shiftTurn()
    {
        currentPlayer =
            currentPlayer === players[0]
                ? players[1]
                : players[0];
    }

    function takeTurn(position)
    {
        if (!currentPlayer) return 'Error';

        const success =
            gameboard.update(position, currentPlayer.move);

        if (!success) return 'Error';

        const result = gameboard.checkWinning();

        if (result === 'Draw') return 'Draw';
        if (result) return 'Win';

        shiftTurn();
        return 'Continue';
    }

    function getCurrentPlayer()
    {
        return currentPlayer;
    }

    return { initGame, resetGame, takeTurn, getCurrentPlayer };
})();


// DISPLAY CONTROLLER
const displayController = (function ()
{
    const startBtn = document.querySelector('.start-btn');
    const resetBtn = document.querySelector('.reset-btn');
    const form = document.querySelector('form');
    const boxes =
        document.querySelectorAll('.tic-tac-toe-container button');
    const boardContainer =
        document.querySelector('.tic-tac-toe-container');
    const winnerText =
        document.querySelector('.winner-text');
    const playerTurnIndicator =
        document.querySelector('.player-turn-indicator');

    let gameStarted = false;

    // Disable board initially
    boxes.forEach(btn => btn.disabled = true);

    // START GAME
    form.addEventListener('submit', (e) =>
    {
        e.preventDefault();

        const p1 = document.querySelector('#player-one').value;
        const p2 = document.querySelector('#player-two').value;

        gameController.initGame(p1, p2);

        const currentPlayer = gameController.getCurrentPlayer().name;

        playerTurnIndicator.textContent = `TURN: ${currentPlayer.toUpperCase()}`;

        winnerText.textContent = '';
        gameStarted = true;
        startBtn.disabled = true;

        // Enable board
        boxes.forEach(btn => btn.disabled = false);
    });

    // RESET GAME
    resetBtn.addEventListener('click', () =>
    {
        form.reset();
        startBtn.disabled = false;
        gameStarted = false;

        resetBoardUI();

        winnerText.textContent = '';
        playerTurnIndicator.textContent = '';

        gameController.resetGame();
    });

    // BOARD CLICK
    boardContainer.addEventListener('click', (e) =>
    {
        if (!gameStarted) return;

        const button = e.target.closest('button');
        if (!button || button.disabled) return;

        const position = Number(button.dataset.cell);

        const currentPlayer = gameController.getCurrentPlayer();

        const result = gameController.takeTurn(position);

        if (result === 'Error') return;

        renderToScreen(button, currentPlayer.move);
        handleGameResult(result, currentPlayer.name);
    });

    function disableBoardUI()
    {
        boxes.forEach(btn => btn.disabled = true);
    }

    function resetBoardUI()
    {
        boxes.forEach(btn =>
        {
            btn.textContent = '';
            btn.disabled = true;
        });
    }

    function handleGameResult(result, playerName)
    {
        if (result === 'Continue')
        {
            const nextPlayer = gameController.getCurrentPlayer().name;
            playerTurnIndicator.textContent = `TURN: ${nextPlayer.toUpperCase()}`;
            return;
        }

        gameStarted = false;
        disableBoardUI();

        winnerText.textContent = result === 'Draw' ? 'DRAW' : `WINNER: ${playerName.toUpperCase()}`;
    }
})();


// RENDER MOVE
function renderToScreen(button, move)
{
    
    button.textContent = move.toUpperCase();
    button.disabled = true;
}
