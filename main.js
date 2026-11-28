
/*
 * This part contains the game's logic such as 2D array, stack, and win/draw algorithms.
 */

import "./style.css";
import { Game } from "./game.js";
import { SoundManager } from "./audio.js";

// --------------------------------------------------
// CREATE GAME AND SOUND MANAGER
// --------------------------------------------------

const game = new Game();
const sound = new SoundManager();

// --------------------------------------------------
// GET HTML ELEMENTS
// --------------------------------------------------

const boardEl = document.getElementById("board");
const statusText = document.getElementById("statusText");
const statusDot = document.getElementById("statusDot");

const scoreXEl = document.getElementById("scoreX");
const scoreOEl = document.getElementById("scoreO");
const scoreDrawEl = document.getElementById("scoreDraw");

const moveHistoryEl = document.getElementById("moveHistory");

const undoBtn = document.getElementById("undoBtn");
const restartBtn = document.getElementById("restartBtn");
const newGameBtn = document.getElementById("newGameBtn");
const resetScoresBtn = document.getElementById("resetScoresBtn");

const soundEffectsToggle = document.getElementById("soundEffectsToggle");
const volumeSlider = document.getElementById("volumeSlider");
const volumeValue = document.getElementById("volumeValue");

const announcementOverlay = document.getElementById("announcementOverlay");
const announcementTitle = document.getElementById("announcementTitle");
const announcementMessage = document.getElementById("announcementMessage");
const announcementNewGame = document.getElementById("announcementNewGame");

const confirmOverlay = document.getElementById("confirmOverlay");
const confirmResetYes = document.getElementById("confirmResetYes");
const confirmResetNo = document.getElementById("confirmResetNo");

// --------------------------------------------------
// BUILD THE 3x3 GAME BOARD
// --------------------------------------------------

function buildBoard() {
  boardEl.innerHTML = "";

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const cell = document.createElement("button");

      cell.className = "cell";
      cell.type = "button";
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.setAttribute(
        "aria-label",
        `Row ${row + 1}, Column ${col + 1}`
      );

      cell.addEventListener("click", () => {
        handleCellClick(row, col);
      });

      boardEl.appendChild(cell);
    }
  }
}

// --------------------------------------------------
// HANDLE PLAYER MOVES
// --------------------------------------------------

function handleCellClick(row, col) {
  sound.init();

  const result = game.makeMove(row, col);

  // Stop if the move is invalid.
  if (!result.success) return;

  // Get the player who just made the move.
  const moves = game.getMoves();
  const lastPlayer = moves[moves.length - 1].player;

  sound.playMove(lastPlayer);

  // Check whether a player has won.
  if (result.winner) {
    sound.playWin();

    showAnnouncement(
      `Player ${result.winner} Wins!`,
      `Three in a row. Well played, Player ${result.winner}.`
    );
  }

  // Check whether the game ended in a draw.
  else if (result.draw) {
    sound.playDraw();

    showAnnouncement(
      "It's a Draw!",
      "The board is full with no winner. Try again?"
    );
  }

  render();
}

// --------------------------------------------------
// RENDER ALL GAME ELEMENTS
// --------------------------------------------------

function render() {
  renderBoard();
  renderStatus();
  renderScores();
  renderHistory();
  renderControls();
}

// --------------------------------------------------
// RENDER THE GAME BOARD
// --------------------------------------------------

function renderBoard() {
  const board = game.getBoard();
  const cells = boardEl.querySelectorAll(".cell");
  const winningLine = game.winningLine;

  cells.forEach((cell) => {
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);

    const value = board[row][col];

    // Clear previous cell styling.
    cell.classList.remove(
      "filled",
      "x",
      "o",
      "winning",
      "disabled"
    );

    cell.textContent = "";

    // Display the player's symbol.
    if (value === "X") {
      cell.textContent = "X";
      cell.classList.add("filled", "x");
    } else if (value === "O") {
      cell.textContent = "O";
      cell.classList.add("filled", "o");
    }

    // Highlight the winning combination.
    if (winningLine) {
      const isWinning = winningLine.some(
        ([r, c]) => r === row && c === col
      );

      if (isWinning) {
        cell.classList.add("winning");
      }
    }

    // Disable occupied cells and cells after game completion.
    const isDisabled = game.isGameOver() || value !== "";

    cell.disabled = isDisabled;

    if (isDisabled) {
      cell.classList.add("disabled");
    }
  });
}

// --------------------------------------------------
// RENDER GAME STATUS
// --------------------------------------------------

function renderStatus() {
  statusDot.classList.remove("x", "o", "draw");

  if (game.winner === "draw") {
    statusText.textContent = "It's a draw!";
    statusDot.classList.add("draw");
  } else if (game.winner) {
    statusText.textContent = `Player ${game.winner} wins!`;

    statusDot.classList.add(
      game.winner === "X" ? "x" : "o"
    );
  } else {
    const currentPlayer = game.getCurrentPlayer();

    statusText.textContent = `Player ${currentPlayer}'s turn`;

    statusDot.classList.add(
      currentPlayer === "X" ? "x" : "o"
    );
  }
}

// --------------------------------------------------
// RENDER SCOREBOARD
// --------------------------------------------------

function renderScores() {
  scoreXEl.textContent = game.scores.X;
  scoreOEl.textContent = game.scores.O;
  scoreDrawEl.textContent = game.scores.draws;
}

// --------------------------------------------------
// RENDER MOVE HISTORY
// --------------------------------------------------

function renderHistory() {
  const moves = game.getMoves();

  // Clear previous history.
  moveHistoryEl.replaceChildren();

  // Display a message when no moves have been made.
  if (moves.length === 0) {
    const emptyMessage = document.createElement("li");

    emptyMessage.className = "history-empty";
    emptyMessage.textContent =
      "No moves yet. Player X starts.";

    moveHistoryEl.appendChild(emptyMessage);

    return;
  }

  // Display every recorded move.
  moves.forEach((move, index) => {
    const historyItem = document.createElement("li");

    historyItem.className =
      `history-item ${move.player === "X" ? "x" : "o"}`;

    const moveNumber = document.createElement("span");
    moveNumber.className = "history-num";
    moveNumber.textContent = `Move ${index + 1}`;

    const playerName = document.createElement("span");
    playerName.className = "history-player";
    playerName.textContent = `Player ${move.player}`;

    const position = document.createElement("span");
    position.className = "history-pos";
    position.textContent =
      `Row ${move.row + 1}, Column ${move.column + 1}`;

    historyItem.append(
      moveNumber,
      playerName,
      position
    );

    moveHistoryEl.appendChild(historyItem);
  });
}

// --------------------------------------------------
// RENDER GAME CONTROLS
// --------------------------------------------------

function renderControls() {
  undoBtn.disabled = game.moveStack.isEmpty();
}

// --------------------------------------------------
// UNDO BUTTON
// --------------------------------------------------

undoBtn.addEventListener("click", () => {
  sound.init();
  sound.playClick();

  const didUndo = game.undo();

  if (didUndo) {
    sound.playUndo();
  }

  render();
});

// --------------------------------------------------
// RESTART GAME
// Clears the board but preserves the scoreboard.
// --------------------------------------------------

restartBtn.addEventListener("click", () => {
  sound.init();
  sound.playClick();
  sound.playRestart();

  game.resetRound();

  hideAnnouncement();
  render();
});

// --------------------------------------------------
// NEW GAME
// Clears the board and resets all scores.
// --------------------------------------------------

newGameBtn.addEventListener("click", () => {
  sound.init();
  sound.playClick();
  sound.playRestart();

  game.resetRound();
  game.resetScores();

  hideAnnouncement();
  render();
});

// --------------------------------------------------
// RESET SCORES BUTTON
// --------------------------------------------------

resetScoresBtn.addEventListener("click", () => {
  sound.init();
  sound.playClick();

  confirmOverlay.classList.add("show");
});

// --------------------------------------------------
// CONFIRM RESET SCORES
// --------------------------------------------------

confirmResetYes.addEventListener("click", () => {
  sound.playClick();

  game.resetScores();

  confirmOverlay.classList.remove("show");

  render();
});

// --------------------------------------------------
// CANCEL RESET SCORES
// --------------------------------------------------

confirmResetNo.addEventListener("click", () => {
  sound.playClick();

  confirmOverlay.classList.remove("show");
});

// --------------------------------------------------
// SOUND EFFECTS SETTINGS
// --------------------------------------------------

soundEffectsToggle.addEventListener("change", () => {
  sound.init();

  sound.soundEffectsOn = soundEffectsToggle.checked;

  if (sound.soundEffectsOn) {
    sound.playClick();
  }
});

// --------------------------------------------------
// VOLUME CONTROL
// --------------------------------------------------

volumeSlider.addEventListener("input", () => {
  const percent = Number(volumeSlider.value);

  volumeValue.textContent = `${percent}%`;

  sound.init();
  sound.setVolume(percent / 100);
});

// --------------------------------------------------
// ANNOUNCEMENT MODAL
// --------------------------------------------------

function showAnnouncement(title, message) {
  announcementTitle.textContent = title;
  announcementMessage.textContent = message;

  announcementOverlay.classList.add("show");
}

function hideAnnouncement() {
  announcementOverlay.classList.remove("show");
}

// --------------------------------------------------
// ANNOUNCEMENT NEW GAME BUTTON
// --------------------------------------------------

announcementNewGame.addEventListener("click", () => {
  sound.init();
  sound.playClick();
  sound.playRestart();

  game.resetRound();

  hideAnnouncement();
  render();
});

// --------------------------------------------------
// CLOSE ANNOUNCEMENT BY CLICKING BACKGROUND
// --------------------------------------------------

announcementOverlay.addEventListener("click", (event) => {
  if (event.target === announcementOverlay) {
    hideAnnouncement();
  }
});

// --------------------------------------------------
// CLOSE RESET CONFIRMATION BY CLICKING BACKGROUND
// --------------------------------------------------

confirmOverlay.addEventListener("click", (event) => {
  if (event.target === confirmOverlay) {
    confirmOverlay.classList.remove("show");
  }
});

// --------------------------------------------------
// INITIALIZE THE GAME
// --------------------------------------------------

buildBoard();
render();
