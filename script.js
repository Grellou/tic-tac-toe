// GAMEBOARD MODULE
const Gameboard = (function () {
  // Game board array
  const board = ["", "", "", "", "", "", "", "", ""];

  return {
    // Get current state of the board
    getBoard: function () {
      return board;
    },

    // Get info about specific cell
    getCell: function (index) {
      return board[index];
    },

    // Check if cell is empty
    isCellEmpty: function (index) {
      if (board[index] === "") {
        return true;
      } else {
        return false;
      }
    },

    // Reset board
    clearBoard: function () {
      for (let i = 0; i < board.length; i++) {
        board[i] = "";
      }
    },

    // Place a mark
    placeMark: function (index, mark) {
      if (this.isCellEmpty(index) && index >= 0 && index <= 8) {
        board[index] = mark;
        return true;
      } else {
        return false;
      }
    },
  };
})();

// PLAYER FACTORY
function Player(name, mark) {
  return {
    // Get player name
    getName: function () {
      return name;
    },

    // Get player mark
    getMark: function () {
      return mark;
    },
  };
}

// GAMECONTROLLER MODULE
const GameController = (function () {
  // Private variables
  let player1;
  let player2;
  let currentPlayer;
  let gameOver;
  let winner;
  let gameStarted = false;

  // Toggle player
  function switchPlayer() {
    if (currentPlayer === player1) {
      currentPlayer = player2;
    } else {
      currentPlayer = player1;
    }
  }

  // Decide who won
  function checkWinner() {
    const winConditions = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    for (let i = 0; i < winConditions.length; i++) {
      // Check if all marks are matching at win conditions positions
      if (
        Gameboard.getCell(winConditions[i][0]) ===
        Gameboard.getCell(winConditions[i][1]) &&
        Gameboard.getCell(winConditions[i][1]) ===
        Gameboard.getCell(winConditions[i][2]) &&
        !Gameboard.isCellEmpty(winConditions[i][0]) &&
        !Gameboard.isCellEmpty(winConditions[i][1]) &&
        !Gameboard.isCellEmpty(winConditions[i][2])
      ) {
        // Check which player has winning mark and declare winner
        if (Gameboard.getCell(winConditions[i][0]) === player1.getMark()) {
          winner = player1;
          gameOver = true;
          return true;
        } else {
          winner = player2;
          gameOver = true;
          return true;
        }
      }
    }
    return false;
  }

  // Declare tie
  function checkTie() {
    // Check if there is no winner
    if (
      getGameStatus().winner === null ||
      getGameStatus().winner === undefined
    ) {
      // Check if board is full
      if (!Gameboard.getBoard().includes("")) {
        gameOver = true;
        return true;
      }
    }
    return false;
  }

  // Play one round of the game
  function playRound(index) {
    // Game not started
    if (!gameStarted) {
      return { success: false, message: "Start the game first!" };
    }
    // Stop if game is over
    if (getGameStatus().gameOver === true) {
      return { success: false, message: "Game is over!" };
    }

    // Check marked placed successfully
    const success = Gameboard.placeMark(index, currentPlayer.getMark());

    // Stop if marked was not placed succesfully
    if (!success) {
      return { success: false, message: "Cell already taken!" };
    }

    // Check if there is a winner
    if (checkWinner()) {
      return { success: true, winner: winner, gameOver: true };
    }

    // Check if there is a tie
    if (checkTie()) {
      return { success: true, tie: true, gameOver: true };
    }

    // Switch player;
    switchPlayer();
    return { success: true, currentPlayer: currentPlayer };
  }

  // Start game
  function startGame(p1Name, p2Name) {
    player1 = Player(p1Name || "Player 1", "X");
    player2 = Player(p2Name || "Player 2", "O");
    currentPlayer = player1;
    gameOver = false;
    winner = null;
    gameStarted = true;
    Gameboard.clearBoard();
    return { currentPlayer: currentPlayer };
  }

  // Get status of the game
  function getGameStatus() {
    return {
      gameOver: gameOver,
      winner: winner,
      currentPlayer: currentPlayer,
      gameStarted: gameStarted,
    };
  }

  // Restart game
  function resetGame() {
    Gameboard.clearBoard();
    gameOver = false;
    winner = null;
    if (gameStarted) {
      currentPlayer = player1;
    }
    return { currentPlayer: currentPlayer, gameStarted: gameStarted };
  }

  return {
    startGame: startGame,
    playRound: playRound,
    getGameStatus: getGameStatus,
    resetGame: resetGame,
  };
})();

// DISPLAY CONTROLLER MODULE
const DisplayController = (function () {
  const boardContainer = document.getElementById("board-container");
  const resultContainer = document.getElementById("result-container");
  const currentPlayerDisplay = document.getElementById("current-player");
  const startButton = document.getElementById("start-game");
  const restartButton = document.getElementById("restart-game");
  const player1Input = document.getElementById("player1-name");
  const player2Input = document.getElementById("player2-name");

  // Display board
  function renderBoard() {
    const squares = boardContainer.querySelectorAll(".board-square");
    squares.forEach((square, index) => {
      const cell = Gameboard.getCell(index);
      square.textContent = cell;
      square.classList.remove("filled", "x", "o");
      if (cell) {
        square.classList.add("filled");
        square.classList.add(cell.toLowerCase());
      }
    });
  }

  // Display result
  function updateDisplay(result) {
    if (result.winner) {
      resultContainer.textContent = `${result.winner.getName()} wins!`;
      currentPlayerDisplay.textContent = "Game Over";
    } else if (result.tie) {
      resultContainer.textContent = "It's a tie!";
      currentPlayerDisplay.textContent = "Game Over";
    } else if (result.currentPlayer) {
      resultContainer.textContent = "";
      currentPlayerDisplay.textContent = `Current turn: ${result.currentPlayer.getName()} (${result.currentPlayer.getMark()})`;
    }
  }

  // Handle placing mark on a cell
  function handleCellClick(event) {
    const index = parseInt(event.target.dataset.index);
    const result = GameController.playRound(index);

    if (result.success) {
      renderBoard();
      updateDisplay(result);
    }
  }

  // Handle starting the game
  function handleStartGame() {
    const result = GameController.startGame(
      player1Input.value,
      player2Input.value,
    );
    renderBoard();
    updateDisplay(result);
    resultContainer.textContent = "";
  }

  // Handle restarting the game
  function handleRestartGame() {
    const result = GameController.resetGame();
    renderBoard();

    if (result.gameStarted) {
      updateDisplay(result);
      resultContainer.textContent = "";
    } else {
      currentPlayerDisplay.textContent = "Enter player name and click Start";
      resultContainer.textContent = "";
    }
  }

  // Initialization
  function init() {
    const squares = boardContainer.querySelectorAll(".board-square");
    squares.forEach((square) => {
      square.addEventListener("click", handleCellClick);
    });

    startButton.addEventListener("click", handleStartGame);
    restartButton.addEventListener("click", handleRestartGame);
  }
  return { init: init };
})();
DisplayController.init();
