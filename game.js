/**
 * Core game logic for Tic Tac Toe
 *
 * This file contains the actual Data Structures & Algorithms:
 *
 *   1. TWO-DIMENSIONAL ARRAY  - the 3x3 board is stored as board[row][column].
 *   2. STACK                  - every valid move is pushed onto a Stack so it
 *                               can be reversed with Undo (Stack.pop()).
 *   3. WIN DETECTION          - checks all rows, columns and diagonals.
 *   4. DRAW DETECTION         - checks whether the board is full with no winner.
 *   5. TURN SWITCHING         - alternates between "X" and "O".
 *   6. MOVE VALIDATION        - blocks occupied cells and moves after game end.
 *   7. UNDO ALGORITHM         - uses Stack.pop() to revert the latest move.
 */

import { Stack } from "./stack.js";

// The two players. X always starts.
const PLAYER_X = "X";
const PLAYER_O = "O";

// All eight winning lines represented as arrays of [row, column] coordinates.
// Checking against this list makes win detection simple and easy to follow.
const WINNING_LINES = [
  // Rows
  [[0, 0], [0, 1], [0, 2]],
  [[1, 0], [1, 1], [1, 2]],
  [[2, 0], [2, 1], [2, 2]],
  // Columns
  [[0, 0], [1, 0], [2, 0]],
  [[0, 1], [1, 1], [2, 1]],
  [[0, 2], [1, 2], [2, 2]],
  // Diagonals
  [[0, 0], [1, 1], [2, 2]],
  [[0, 2], [1, 1], [2, 0]],
];

/**
 * Game holds the complete state of a single Tic-Tac-Toe round plus the
 * scoreboard which survives across multiple rounds.
 */
export class Game {
  constructor() {
    // The scoreboard persists between rounds (Restart / New Game keep it).
    this.scores = { X: 0, O: 0, draws: 0 };

    // Stack that records every valid move so we can Undo them in LIFO order.
    this.moveStack = new Stack();

    this.resetRound();
  }

  /**
   * Start a fresh round. The 2D array is rebuilt, the stack is emptied and
   * Player X is set as the current player. The scoreboard is NOT touched.
   */
  resetRound() {
    // --- TWO-DIMENSIONAL ARRAY ---------------------------------------
    // The board is a real 3x3 JavaScript 2D array. board[row][column] holds
    // either "" (empty), "X" or "O". This array is the single source of
    // truth for the game - the UI is drawn from it.
    this.board = [
      ["", "", ""],
      ["", "", ""],
      ["", "", ""],
    ];

    // Clear the move stack for the new round.
    this.moveStack.clear();

    // X always takes the first turn.
    this.currentPlayer = PLAYER_X;

    // null = game still in progress. Becomes "X", "O" or "draw" when over.
    this.winner = null;

    // The winning line (array of [row, column]) when there is a winner.
    this.winningLine = null;
  }

  /**
   * Return the player whose turn it is ("X" or "O").
   */
  getCurrentPlayer() {
    return this.currentPlayer;
  }

  /**
   * Return the 2D board array.
   */
  getBoard() {
    return this.board;
  }

  /**
   * Return a copy of the move stack items (newest last) for the history panel.
   */
  getMoves() {
    return this.moveStack.items.slice();
  }

  /**
   * Return true when the round has ended (a win or a draw).
   */
  isGameOver() {
    return this.winner !== null;
  }

  /**
   * MOVE VALIDATION + MAKING A MOVE
   *
   * Attempt to place the current player's symbol at [row][column].
   * Returns an object describing the result so the UI can react:
   *   { success: boolean, reason?: string, winner?, winningLine?, draw? }
   */
  makeMove(row, column) {
    // Rule: no moves after the game has ended.
    if (this.isGameOver()) {
      return { success: false, reason: "game-over" };
    }

    // Rule: row/column must be inside the 3x3 grid.
    if (row < 0 || row > 2 || column < 0 || column > 2) {
      return { success: false, reason: "out-of-bounds" };
    }

    // Rule: the target cell must be empty (no overwriting moves).
    if (this.board[row][column] !== "") {
      return { success: false, reason: "occupied" };
    }

    // --- RECORD THE MOVE IN THE 2D ARRAY ---
    this.board[row][column] = this.currentPlayer;

    // --- RECORD THE MOVE ON THE STACK ---
    // Each move is stored as an object so Undo can fully reverse it.
    this.moveStack.push({
      player: this.currentPlayer,
      row,
      column,
    });

    // --- CHECK FOR A WIN ---
    const winningLine = this.checkWin(this.currentPlayer);
    if (winningLine) {
      this.winner = this.currentPlayer;
      this.winningLine = winningLine;
      this.scores[this.currentPlayer] += 1;
      return {
        success: true,
        winner: this.currentPlayer,
        winningLine,
      };
    }

    // --- CHECK FOR A DRAW ---
    if (this.checkDraw()) {
      this.winner = "draw";
      this.scores.draws += 1;
      return { success: true, draw: true };
    }

    // --- TURN SWITCHING ---
    // No win and no draw -> switch to the other player.
    this.switchTurn();

    return { success: true };
  }

  /**
   * TURN SWITCHING ALGORITHM
   * Alternate between Player X and Player O.
   */
  switchTurn() {
    this.currentPlayer = this.currentPlayer === PLAYER_X ? PLAYER_O : PLAYER_X;
  }

  /**
   * UNDO ALGORITHM (uses the Stack)
   *
   * Reverse the most recent move by popping it off the stack, clearing the
   * matching cell in the 2D array, and restoring the correct player's turn.
   * Returns true if an undo happened, false if there was nothing to undo.
   */
  undo() {
    // Nothing to undo when the stack is empty.
    if (this.moveStack.isEmpty()) {
      return false;
    }

    // --- POP THE LATEST MOVE OFF THE STACK ---
    const lastMove = this.moveStack.pop();

    // --- RESTORE THE BOARD CELL TO EMPTY ---
    this.board[lastMove.row][lastMove.column] = "";

    // If the game had ended because of this move, undo the end state too.
    if (this.isGameOver()) {
      // Roll back the scoreboard addition that the win/draw caused.
      if (this.winner === "draw") {
        this.scores.draws -= 1;
      } else if (this.winner === PLAYER_X || this.winner === PLAYER_O) {
        this.scores[this.winner] -= 1;
      }
      this.winner = null;
      this.winningLine = null;
    }

    // --- RESTORE THE CORRECT PLAYER'S TURN ---
    // After popping, it is once again the turn of the player who made the move.
    this.currentPlayer = lastMove.player;

    return true;
  }

  /**
   * WIN DETECTION ALGORITHM
   *
   * Check all eight winning lines. If any line is fully filled by the given
   * player, return that line (array of [row, column]). Otherwise return null.
   */
  checkWin(player) {
    for (const line of WINNING_LINES) {
      const [[r1, c1], [r2, c2], [r3, c3]] = line;
      if (
        this.board[r1][c1] === player &&
        this.board[r2][c2] === player &&
        this.board[r3][c3] === player
      ) {
        return line;
      }
    }
    return null;
  }

  /**
   * DRAW DETECTION ALGORITHM
   *
   * The game is a draw when every cell is occupied AND there is no winner.
   * (This is only called after win detection has already failed.)
   */
  checkDraw() {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if (this.board[row][col] === "") {
          return false; // at least one empty cell remains
        }
      }
    }
    return true;
  }

  /**
   * Reset only the scoreboard to zero. Does not affect the current round.
   */
  resetScores() {
    this.scores = { X: 0, O: 0, draws: 0 };
  }
}

export { PLAYER_X, PLAYER_O };
