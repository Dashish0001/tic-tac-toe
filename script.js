
/* ==========================================
   1. GAMEBOARD MODULE
========================================== */

const Gameboard = (() => {

    let board = Array(9).fill("");

    const getBoard = () => [...board];

    const placeMarker = (index, marker) => {

        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index > 8 ||
            board[index] !== ""
        ) {
            return false;
        }

        board[index] = marker;
        return true;
    };

    const reset = () => {
        board = Array(9).fill("");
    };

    return {
        getBoard,
        placeMarker,
        reset
    };

})();


/* ==========================================
   2. PLAYER FACTORY
========================================== */

const Player = (name, marker, type = "human") => ({
    name,
    marker,
    type
});


/* ==========================================
   3. GAME CONTROLLER
========================================== */

const GameController = (() => {

    let players = [
        Player("Player 1", "X"),
        Player("Player 2", "O")
    ];

    let activePlayer = players[0];

    let gameOver = true;
    let winner = null;
    let gameMode = "human";
    let difficulty = "easy";
    let hasStarted = false;

    const winningCombinations = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],

        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],

        [0, 4, 8],
        [2, 4, 6]
    ];


    // CHECK WINNER

    const getWinningMarker = (board) => {

        for (const [a, b, c] of winningCombinations) {

            if (
                board[a] &&
                board[a] === board[b] &&
                board[b] === board[c]
            ) {
                return board[a];
            }
        }

        return null;
    };


    // PLAY ROUND

    const playRound = (index) => {

        if (gameOver || !hasStarted) return false;

        const success = Gameboard.placeMarker(
            index,
            activePlayer.marker
        );

        if (!success) return false;

        const board = Gameboard.getBoard();

        const winningMarker = getWinningMarker(board);

        if (winningMarker) {

            gameOver = true;
            winner = activePlayer;

            return true;
        }

        if (board.every(cell => cell !== "")) {

            gameOver = true;

            return true;
        }

        activePlayer =
            activePlayer === players[0]
                ? players[1]
                : players[0];

        return true;
    };


    // GET STATUS

    const getGameStatus = () => ({
        gameOver,
        winner,
        activePlayer,
        players: [...players],
        gameMode,
        difficulty,
        hasStarted
    });


    // START GAME

    const startGame = (name1, name2, mode, level) => {

        gameMode = mode;
        difficulty = level;

        players = [
            Player(name1, "X", "human"),

            Player(
                name2,
                "O",
                mode === "robot" ? "robot" : "human"
            )
        ];

        hasStarted = true;

        restart();
    };


    // RESTART

    const restart = () => {

        Gameboard.reset();

        activePlayer = players[0];

        gameOver = !hasStarted;

        winner = null;
    };


    /* ======================================
       4. ROBOT AI
    ====================================== */

    const getEmptyCells = (board) => {

        return board
            .map((cell, index) =>
                cell === "" ? index : null
            )
            .filter(index => index !== null);
    };


    // EASY: RANDOM MOVE

    const getEasyMove = (board) => {

        const emptyCells = getEmptyCells(board);

        return emptyCells[
            Math.floor(Math.random() * emptyCells.length)
        ];
    };


    // MEDIUM: WIN, BLOCK, STRATEGIC MOVE

    const getMediumMove = (board) => {

        const emptyCells = getEmptyCells(board);

        // Try to win

        for (const index of emptyCells) {

            const testBoard = [...board];

            testBoard[index] = "O";

            if (getWinningMarker(testBoard) === "O") {
                return index;
            }
        }


        // Block human from winning

        for (const index of emptyCells) {

            const testBoard = [...board];

            testBoard[index] = "X";

            if (getWinningMarker(testBoard) === "X") {
                return index;
            }
        }


        // Take center

        if (board[4] === "") return 4;


        // Take a corner

        const corners = [0, 2, 6, 8].filter(
            index => board[index] === ""
        );

        if (corners.length) {
            return corners[
                Math.floor(Math.random() * corners.length)
            ];
        }

        return getEasyMove(board);
    };


    // HARD: MINIMAX AI

    const minimax = (board, isMaximizing, depth) => {

        const winningMarker = getWinningMarker(board);

        if (winningMarker === "O") return 10 - depth;

        if (winningMarker === "X") return depth - 10;

        if (board.every(cell => cell !== "")) return 0;


        if (isMaximizing) {

            let bestScore = -Infinity;

            for (let i = 0; i < 9; i++) {

                if (board[i] !== "") continue;

                board[i] = "O";

                const score = minimax(
                    board,
                    false,
                    depth + 1
                );

                board[i] = "";

                bestScore = Math.max(bestScore, score);
            }

            return bestScore;

        } else {

            let bestScore = Infinity;

            for (let i = 0; i < 9; i++) {

                if (board[i] !== "") continue;

                board[i] = "X";

                const score = minimax(
                    board,
                    true,
                    depth + 1
                );

                board[i] = "";

                bestScore = Math.min(bestScore, score);
            }

            return bestScore;
        }
    };


    const getHardMove = (board) => {

        let bestScore = -Infinity;
        let bestMove = null;

        for (let i = 0; i < 9; i++) {

            if (board[i] !== "") continue;

            board[i] = "O";

            const score = minimax(
                board,
                false,
                1
            );

            board[i] = "";

            if (score > bestScore) {

                bestScore = score;
                bestMove = i;
            }
        }

        return bestMove;
    };


    // SELECT ROBOT MOVE

    const getRobotMove = () => {

        if (
            gameOver ||
            activePlayer.type !== "robot"
        ) {
            return null;
        }

        const board = Gameboard.getBoard();

        if (difficulty === "easy") {
            return getEasyMove(board);
        }

        if (difficulty === "medium") {
            return getMediumMove(board);
        }

        return getHardMove(board);
    };


    return {
        playRound,
        getGameStatus,
        startGame,
        restart,
        getRobotMove
    };

})();


/* ==========================================
   5. DISPLAY CONTROLLER
========================================== */

const DisplayController = (() => {

    const gameContainer =
        document.querySelector(".game-container");

    const gameboardElement =
        document.querySelector("#gameboard");

    const statusElement =
        document.querySelector("#game-status");

    const turnIndicator =
        document.querySelector("#turn-indicator");

    const modeSelect =
        document.querySelector("#game-mode");

    const difficultySelect =
        document.querySelector("#difficulty");

    const difficultyField =
        document.querySelector("#difficulty-field");

    const player1Input =
        document.querySelector("#player1");

    const player2Input =
        document.querySelector("#player2");

    const player2Label =
        document.querySelector("#player2-label");

    const startButton =
        document.querySelector("#start-btn");

    const restartButton =
        document.querySelector("#restart-btn");


    let robotTimer = null;
    let turnToken = 0;
    let isThinking = false;


    // MODE SELECTION UI

    const updateSetup = () => {

        const robotMode = modeSelect.value === "robot";

        difficultyField.hidden = !robotMode;

        player2Label.innerHTML = robotMode
            ? 'Robot Name <span class="o-label">● O 🤖</span>'
            : 'Player 2 <span class="o-label">● O</span>';

        player2Input.placeholder = robotMode
            ? "Enter robot name"
            : "Enter player 2 name";

        if (robotMode && player2Input.value === "Player 2") {
            player2Input.value = "Phoenix Bot";
        }

        if (!robotMode && player2Input.value === "Phoenix Bot") {
            player2Input.value = "Player 2";
        }
    };


    modeSelect.addEventListener("change", updateSetup);


    // CANCEL OLD ROBOT TURN

    const cancelRobotTurn = () => {

        turnToken++;

        if (robotTimer !== null) {
            clearTimeout(robotTimer);
            robotTimer = null;
        }

        isThinking = false;

        gameContainer.classList.remove("thinking");
    };


    // RENDER GAME

    const render = () => {

        const board = Gameboard.getBoard();

        const status = GameController.getGameStatus();


        // ACTIVE PLAYER THEME

        gameContainer.classList.toggle(
            "player-x",
            status.activePlayer.marker === "X"
        );

        gameContainer.classList.toggle(
            "player-o",
            status.activePlayer.marker === "O"
        );


        // RENDER CELLS

        gameboardElement.innerHTML = "";

        board.forEach((marker, index) => {

            const cell = document.createElement("button");

            cell.type = "button";

            cell.classList.add("cell");

            cell.dataset.index = index;

            cell.textContent = marker;

            if (marker === "X") {
                cell.classList.add("marker-x");
            }

            if (marker === "O") {
                cell.classList.add("marker-o");
            }

            cell.disabled =
                !status.hasStarted ||
                status.gameOver ||
                isThinking ||
                marker !== "";

            gameboardElement.appendChild(cell);

        });


        // GAME STATUS

        if (!status.hasStarted) {

            statusElement.textContent =
                "Choose your mode and start!";

        } else if (status.winner) {

            statusElement.textContent =
                `🏆 ${status.winner.name} wins!`;

        } else if (status.gameOver) {

            statusElement.textContent =
                "🤝 It's a draw!";

        } else if (isThinking) {

            statusElement.textContent =
                `${status.activePlayer.name} is thinking... 🤖`;

        } else {

            statusElement.textContent =
                `${status.activePlayer.name}'s turn`;
        }

        turnIndicator.style.visibility =
            status.hasStarted ? "visible" : "hidden";
    };


    // ROBOT TURN

    const scheduleRobotMove = () => {

        const status = GameController.getGameStatus();

        if (
            status.gameOver ||
            !status.hasStarted ||
            status.activePlayer.type !== "robot"
        ) {
            return;
        }

        cancelRobotTurn();

        isThinking = true;

        const currentToken = turnToken;

        render();

        robotTimer = setTimeout(() => {

            if (currentToken !== turnToken) return;

            const currentStatus =
                GameController.getGameStatus();

            if (
                currentStatus.gameOver ||
                currentStatus.activePlayer.type !== "robot"
            ) {
                return;
            }

            const move = GameController.getRobotMove();

            if (move !== null) {
                GameController.playRound(move);
            }

            isThinking = false;

            robotTimer = null;

            render();

        }, 550);

    };


    // HANDLE PLAYER MOVE

    const handleMove = (index) => {

        if (isThinking) return;

        const success = GameController.playRound(index);

        if (!success) return;

        render();

        const status = GameController.getGameStatus();

        if (
            !status.gameOver &&
            status.activePlayer.type === "robot"
        ) {
            scheduleRobotMove();
        }
    };


    // BOARD CLICK

    gameboardElement.addEventListener("click", event => {

        const cell = event.target.closest(".cell");

        if (!cell) return;

        handleMove(Number(cell.dataset.index));

    });


    // START GAME

    startButton.addEventListener("click", () => {

        const name1 =
            player1Input.value.trim() || "Player 1";

        const name2 =
            player2Input.value.trim() ||
            (modeSelect.value === "robot"
                ? "Phoenix Bot"
                : "Player 2");

        if (name1.toLowerCase() === name2.toLowerCase()) {

            statusElement.textContent =
                "Please use different names!";

            return;
        }

        cancelRobotTurn();

        GameController.startGame(
            name1,
            name2,
            modeSelect.value,
            difficultySelect.value
        );

        render();

    });


    // RESTART GAME

    restartButton.addEventListener("click", () => {

        const status = GameController.getGameStatus();

        if (!status.hasStarted) return;

        cancelRobotTurn();

        GameController.restart();

        render();

    });


    // INITIALIZE

    updateSetup();

    render();

})();
