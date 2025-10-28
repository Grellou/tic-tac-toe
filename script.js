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

const GameController = (function () {
  // Private variables
  let player1;
  let player2;
  let currentPlayer;
  let gameOver;
  let winner;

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
          console.log(`Winner is ${player1.getName()}`);
          gameOver = true;
        } else {
          winner = player2;
          console.log(`Winner is ${player2.getName()}`);
          gameOver = true;
        }
      }
    }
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
        console.log("It's a tie!!");
        gameOver = true;
      }
    }
  }

  // Play one round of the game
  function playRound(index) {
    // Stop if game is over
    if (getGameStatus().gameOver === true) {
      return;
    }

    // Check marked placed successfully
    const success = Gameboard.placeMark(index, currentPlayer.getMark());

    // Stop if marked was not placed succesfully
    if (!success) {
      return;
    }

    // Check if someone won
    checkWinner();

    // Check if there is a tie
    if (!getGameStatus().gameOver) {
      checkTie();
    }

    // Switch player;
    if (!getGameStatus().gameOver) {
      switchPlayer();
    }
  }

  // Start game
  function startGame(p1Name, p2Name) {
    player1 = Player(p1Name, "X");
    player2 = Player(p2Name, "O");
    currentPlayer = player1;
    gameOver = false;
    winner = null;
  }

  // Get status of the game
  function getGameStatus() {
    const status = {
      gameOver: gameOver,
      winner: winner,
      currentPlayer: currentPlayer,
    };
    return status;
  }

  // Get current player
  function getCurrentPlayer() {
    return currentPlayer;
  }

  // Restart game
  function resetGame() {
    Gameboard.clearBoard();
    gameOver = false;
    winner = null;
    currentPlayer = player1;
  }

  return {
    startGame: startGame,
    playRound: playRound,
    getGameStatus: getGameStatus,
    resetGame: resetGame,
    getCurrentPlayer: getCurrentPlayer,
  };
})();
