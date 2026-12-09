"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getComputerMove, getScoreResult, getWinner } from "./game-logic.mjs";

const emptyBoard = () => Array(9).fill(null);

export default function TicTacToe() {
  const [board, setBoard] = useState(emptyBoard);
  const [mode, setMode] = useState("friend");
  const [playerSymbol, setPlayerSymbol] = useState("X");
  const [difficulty, setDifficulty] = useState("easy");
  const [score, setScore] = useState({ you: 0, opponent: 0, draws: 0 });
  const lastComputerTurn = useRef(null);
  const winner = getWinner(board);
  const isDraw = !winner && board.every(Boolean);
  const currentPlayer = board.filter(Boolean).length % 2 === 0 ? "X" : "O";
  const computerSymbol = playerSymbol === "X" ? "O" : "X";
  const isComputerTurn =
    mode === "computer" &&
    currentPlayer === computerSymbol &&
    !winner &&
    !isDraw;
  const status =
    winner && mode === "computer"
      ? winner === playerSymbol
        ? "Você venceu!"
        : "A máquina venceu."
      : winner
        ? winner === playerSymbol
          ? "Você venceu!"
          : "Seu amigo venceu."
        : isDraw
          ? "Empate! Boa partida."
          : mode === "computer"
            ? isComputerTurn
              ? `Vez da máquina (${computerSymbol})`
              : `Sua vez (${playerSymbol})`
            : currentPlayer === playerSymbol
              ? `Sua vez (${playerSymbol})`
              : `Vez do amigo (${computerSymbol})`;

  const recordMove = useCallback(
    (index, symbol) => {
      const nextBoard = board.map((cell, cellIndex) =>
        cellIndex === index ? symbol : cell,
      );
      setBoard(nextBoard);

      const result = getScoreResult(nextBoard, playerSymbol);
      if (result) {
        setScore((currentScore) => ({
          ...currentScore,
          [result]: currentScore[result] + 1,
        }));
      }
    },
    [board, playerSymbol],
  );

  useEffect(() => {
    if (!isComputerTurn) {
      return;
    }

    const turnKey = `${board.join("")}:${computerSymbol}:${difficulty}`;
    if (lastComputerTurn.current === turnKey) {
      return;
    }
    lastComputerTurn.current = turnKey;

    const move = getComputerMove(
      board,
      computerSymbol,
      playerSymbol,
      difficulty,
    );
    recordMove(move, computerSymbol);
  }, [
    board,
    computerSymbol,
    difficulty,
    isComputerTurn,
    playerSymbol,
    recordMove,
  ]);

  function play(index) {
    if (
      board[index] ||
      winner ||
      isDraw ||
      (mode === "computer" && isComputerTurn)
    ) {
      return;
    }

    recordMove(index, currentPlayer);
  }

  function restart() {
    lastComputerTurn.current = null;
    setBoard(emptyBoard());
  }

  function changeSetting(setSetting, value) {
    lastComputerTurn.current = null;
    setSetting(value);
    setBoard(emptyBoard());
  }

  return (
    <section className="tic-tac-toe" aria-labelledby="game-title">
      <div className="tic-tac-toe__heading">
        <p className="playtime__eyebrow">Jogo rápido</p>
        <h1 className="tic-tac-toe__title" id="game-title">
          Jogo da velha
        </h1>
        <p className="tic-tac-toe__description">
          Alterne as jogadas e complete uma linha, coluna ou diagonal.
        </p>
      </div>

      <div className="tic-tac-toe__settings">
        <fieldset className="tic-tac-toe__choice">
          <legend>Como quer jogar?</legend>
          <label>
            <input
              type="radio"
              name="game-mode"
              value="friend"
              checked={mode === "friend"}
              onChange={() => changeSetting(setMode, "friend")}
            />
            Com um amigo
          </label>
          <label>
            <input
              type="radio"
              name="game-mode"
              value="computer"
              checked={mode === "computer"}
              onChange={() => changeSetting(setMode, "computer")}
            />
            Contra a máquina
          </label>
        </fieldset>

        <fieldset className="tic-tac-toe__choice">
          <legend>Seu símbolo</legend>
          {["X", "O"].map((symbol) => (
            <label key={symbol}>
              <input
                type="radio"
                name="player-symbol"
                value={symbol}
                checked={playerSymbol === symbol}
                onChange={() => changeSetting(setPlayerSymbol, symbol)}
              />
              {symbol}
            </label>
          ))}
          <span className="tic-tac-toe__hint">
            {mode === "friend"
              ? `Seu amigo joga com ${computerSymbol}.`
              : `A máquina joga com ${computerSymbol}.`}
          </span>
        </fieldset>

        {mode === "computer" && (
          <div className="tic-tac-toe__difficulty">
            <label htmlFor="game-difficulty">Dificuldade da máquina</label>
            <select
              id="game-difficulty"
              value={difficulty}
              onChange={(event) =>
                changeSetting(setDifficulty, event.target.value)
              }
            >
              <option value="easy">Fácil</option>
              <option value="medium">Médio</option>
              <option value="hard">Difícil</option>
            </select>
            <span className="tic-tac-toe__hint">
              {difficulty === "easy"
                ? "A máquina escolhe uma casa livre."
                : difficulty === "medium"
                  ? "Tenta vencer ou bloquear sua jogada."
                  : "A máquina joga para não perder."}
            </span>
          </div>
        )}
      </div>

      <section
        className="tic-tac-toe__score"
        aria-labelledby="score-title"
        aria-live="polite"
      >
        <h2 className="tic-tac-toe__score-title" id="score-title">
          Placar da sessão
        </h2>
        <dl className="tic-tac-toe__score-list">
          <div>
            <dt>Você</dt>
            <dd>{score.you}</dd>
          </div>
          <div>
            <dt>{mode === "computer" ? "Máquina" : "Amigo"}</dt>
            <dd>{score.opponent}</dd>
          </div>
          <div>
            <dt>Empates</dt>
            <dd>{score.draws}</dd>
          </div>
        </dl>
      </section>

      <p className="tic-tac-toe__status" role="status" aria-live="polite">
        {status}
      </p>

      <div
        className="tic-tac-toe__board"
        role="group"
        aria-label="Tabuleiro do jogo da velha"
      >
        {board.map((cell, index) => (
          <button
            className={`tic-tac-toe__cell${cell ? ` tic-tac-toe__cell--${cell.toLowerCase()}` : ""}`}
            type="button"
            key={index}
            aria-label={`Casa ${index + 1}${cell ? `, ${cell}` : ", vazia"}`}
            onClick={() => play(index)}
            disabled={Boolean(
              cell ||
              winner ||
              isDraw ||
              (mode === "computer" && isComputerTurn),
            )}
          >
            {cell}
          </button>
        ))}
      </div>

      <button className="tic-tac-toe__restart" type="button" onClick={restart}>
        Reiniciar partida
      </button>
    </section>
  );
}
