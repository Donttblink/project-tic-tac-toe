function Cell() {
  let value = "";

  const addMark = (player) => {
    value = player;
  };

  const getValue = () => value;

  return { addMark, getValue };
}

function Gameboard() {
  const rows = 3;
  const columns = 3;
  const board = [];

  for (let r = 0; r < rows; r++) {
    board[r] = [];
    for (let c = 0; c < columns; c++) {
      board[r].push(Cell());
    }
  }

  const getBoard = () => board;

  const placeMark = (player, row, column) => {
    if (board[row][column].getValue() === "") {
      board[row][column].addMark(player);
      return true;
    }
    return false;
  };

  const printBoard = () => {
    const values = board.map((row) => row.map((cell) => cell.getValue()));
    console.table(values);
  };

  const resetBoard = () => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        board[r][c].addMark("");
      }
    }
  };

  return { getBoard, placeMark, printBoard, resetBoard };
}

function GameController(
  playerOneName = "Player One",
  playerTwoName = "Player Two",
) {
  const board = Gameboard();

  const players = [
    { name: playerOneName, token: "X" },
    { name: playerTwoName, token: "O" },
  ];

  const score = { X: 0, O: 0 };

  const getScores = () => score;

  const resetScores = () => {
    score.X = 0;
    score.O = 0;
  };

  let activePlayer = players[0];

  const switchTurn = () => {
    activePlayer = activePlayer === players[0] ? players[1] : players[0];
  };

  const getActivePlayer = () => activePlayer;

  const setPlayerNames = (one, two) => {
    players[0].name = one;
    players[1].name = two;
  };

  const printNewRound = () => {
    board.printBoard();
    console.log(`${activePlayer.name}'s turn.`);
  };

  const won = () => {
    const winningRows = [
      [
        [0, 0],
        [0, 1],
        [0, 2],
      ],
      [
        [1, 0],
        [1, 1],
        [1, 2],
      ],
      [
        [2, 0],
        [2, 1],
        [2, 2],
      ],
      [
        [0, 0],
        [1, 0],
        [2, 0],
      ],
      [
        [0, 1],
        [1, 1],
        [2, 1],
      ],
      [
        [0, 2],
        [1, 2],
        [2, 2],
      ],
      [
        [0, 0],
        [1, 1],
        [2, 2],
      ],
      [
        [0, 2],
        [1, 1],
        [2, 0],
      ],
    ];
    const grid = board.getBoard();
    const hasWon = winningRows.some((line) =>
      line.every(([r, c]) => grid[r][c].getValue() === activePlayer.token),
    );
    if (hasWon) {
      console.log(`${activePlayer.name} has 3 in a row, they win!`);
    }
    return hasWon;
  };

  const tie = () => {
    const grid = board.getBoard();
    const isTie = grid.every((row) =>
      row.every((cell) => cell.getValue() !== ""),
    );
    if (isTie) {
      console.log("The board is full. Cat's Game.");
    }
    return isTie;
  };

  const playRound = (row, column) => {
    console.log(`${activePlayer.name} marks square ${row}, ${column}..`);

    const marked = board.placeMark(activePlayer.token, row, column);
    if (!marked) {
      console.log("That square is already Marked. Try again!");
      return;
    }

    const gameOver = won();
    if (gameOver) {
      board.printBoard();
      console.log(`${activePlayer.name} gets first turn for winning.`);
      score[activePlayer.token] += 1;
      return "win";
    }

    const gameTied = tie();
    if (gameTied) {
      board.printBoard();
      switchTurn();
      return "tie";
    }

    switchTurn();
    printNewRound();
  };

  printNewRound();
  return {
    playRound,
    getActivePlayer,
    getBoard: board.getBoard,
    resetBoard: board.resetBoard,
    setPlayerNames,
    getScores,
    resetScores,
  };
}

function ScreenController() {
  const game = GameController();
  const maxScore = 10;
  let gameOver = true;
  let lastResult = "start";
  const playerTurnDiv = document.querySelector(".turn");
  const boardDiv = document.querySelector(".board");
  const newGameBtn = document.querySelector(".new-game");
  const playerOneName = document.querySelector(".player-one-name");
  const playerTwoName = document.querySelector(".player-two-name");
  const playerOneInput = document.querySelector(".player-one-input");
  const playerTwoInput = document.querySelector(".player-two-input");
  const screen = document.querySelector(".tv");
  const p1Meter = document.querySelector(".p1-fill");
  const p2Meter = document.querySelector(".p2-fill");

  const updateScreen = (result) => {
    lastResult = result;
    boardDiv.textContent = "";
    const scores = game.getScores();

    const board = game.getBoard();
    const activePlayer = game.getActivePlayer();

    p1Meter.style.width = `${(scores.X / maxScore) * 100}%`;
    p2Meter.style.width = `${(scores.O / maxScore) * 100}%`;

    playerTurnDiv.classList.remove("x", "o");
    if (result === "win") {
      playerTurnDiv.classList.add(activePlayer.token.toLowerCase());
      playerTurnDiv.textContent = `${activePlayer.token} got three in a row!`;
    } else if (result === "tie") {
      playerTurnDiv.textContent = "Cat's game.";
    } else if (result === "start") {
      playerTurnDiv.textContent = "Click To Start";
    } else {
      playerTurnDiv.classList.add(activePlayer.token.toLowerCase());
      playerTurnDiv.textContent = `${activePlayer.token}'s turn!`;
    }

    board.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const cellButton = document.createElement("button");
        cellButton.classList.add("cell");
        cellButton.dataset.row = rowIndex;
        cellButton.dataset.column = colIndex;
        cellButton.textContent = cell.getValue();
        if (cellButton.textContent !== "") {
          cellButton.classList.add(cell.getValue().toLowerCase());
        }
        boardDiv.appendChild(cellButton);
      });
    });
  };

  function clickHandlerBoard(e) {
    const selectedCellRow = e.target.dataset.row;
    const selectedCellColumn = e.target.dataset.column;

    if (!selectedCellRow && !selectedCellColumn) return;
    if (gameOver) {
      gameOver = false;
      game.resetBoard();
      updateScreen();
      return;
    }

    const result = game.playRound(selectedCellRow, selectedCellColumn);

    if (result === "win" || result === "tie") {
      gameOver = true;
    }

    updateScreen(result);
  }

  function saveName(span, input, fallback) {
    span.textContent = input.value.trim() || fallback;
    input.classList.add("hidden");
    span.classList.remove("hidden");
    game.setPlayerNames(playerOneName.textContent, playerTwoName.textContent);
    updateScreen(lastResult);
  }

  function editName(span, input) {
    span.classList.add("hidden");
    input.classList.remove("hidden");
    input.value = span.textContent;
    input.focus();
  }

  function newGameHandler() {
    gameOver = false;
    game.resetScores();
    game.resetBoard();
    updateScreen();
  }

  screen.addEventListener("click", newGameHandler, { once: true });
  boardDiv.addEventListener("click", clickHandlerBoard);
  newGameBtn.addEventListener("click", newGameHandler);
  updateScreen("start");
  playerOneName.addEventListener("click", () =>
    editName(playerOneName, playerOneInput),
  );
  playerOneInput.addEventListener("blur", () =>
    saveName(playerOneName, playerOneInput, "Player One"),
  );
  playerOneInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      playerOneInput.blur();
    }
  });
  playerTwoName.addEventListener("click", () =>
    editName(playerTwoName, playerTwoInput),
  );
  playerTwoInput.addEventListener("blur", () =>
    saveName(playerTwoName, playerTwoInput, "Player Two"),
  );
  playerTwoInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      playerTwoInput.blur();
    }
  });
}

ScreenController();
