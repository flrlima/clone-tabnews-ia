"use client";

import { useEffect, useRef, useState } from "react";
import {
  advanceGame,
  applyAction,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  createInitialGame,
  getGravityInterval,
  getGhostPiece,
  getPieceCells,
  LINES_TO_WIN,
} from "./tetris-logic.mjs";

const boardCells = Array.from(
  { length: BOARD_WIDTH * BOARD_HEIGHT },
  (_, index) => ({
    x: index % BOARD_WIDTH,
    y: Math.floor(index / BOARD_WIDTH),
  }),
);

const keyActions = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowDown: "soft-drop",
  ArrowUp: "rotate",
  a: "left",
  d: "right",
  s: "soft-drop",
  w: "rotate",
  x: "rotate",
  z: "rotate-counterclockwise",
};

const controlButtons = [
  { action: "rotate-counterclockwise", label: "Girar à esquerda", icon: "↶" },
  { action: "rotate", label: "Girar à direita", icon: "↻" },
  { action: "left", label: "Mover para a esquerda", icon: "←" },
  { action: "soft-drop", label: "Descer", icon: "↓" },
  { action: "right", label: "Mover para a direita", icon: "→" },
  { action: "hard-drop", label: "Queda rápida", icon: "⇊" },
];

const pieceNames = {
  I: "I",
  J: "J",
  L: "L",
  O: "O",
  S: "S",
  T: "T",
  Z: "Z",
};

const initialGame = () => createInitialGame(() => 0);

function toggleGame(game) {
  if (game.status === "playing") {
    return { ...game, status: "paused" };
  }

  if (game.status === "paused") {
    return { ...game, status: "playing" };
  }

  return { ...createInitialGame(), status: "playing" };
}

export default function TetrisGame() {
  const [game, setGame] = useState(initialGame);
  const gameRef = useRef(game);

  useEffect(() => {
    if (game.status !== "playing") {
      return undefined;
    }

    const timer = window.setInterval(() => {
      const nextGame = advanceGame(gameRef.current);
      if (nextGame !== gameRef.current) {
        gameRef.current = nextGame;
        setGame(nextGame);
      }
    }, getGravityInterval(game.level));

    return () => window.clearInterval(timer);
  }, [game.level, game.status]);

  useEffect(() => {
    function handleKeyDown(event) {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.matches("input, textarea, select"))
      ) {
        return;
      }

      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const action = keyActions[key];
      if (action) {
        event.preventDefault();
        const nextGame = applyAction(gameRef.current, action);
        if (nextGame !== gameRef.current) {
          gameRef.current = nextGame;
          setGame(nextGame);
        }
        return;
      }

      if (event.code === "Space") {
        if (target instanceof HTMLElement && target.closest("button, a")) {
          return;
        }
        event.preventDefault();
        const nextGame = applyAction(gameRef.current, "hard-drop");
        if (nextGame !== gameRef.current) {
          gameRef.current = nextGame;
          setGame(nextGame);
        }
      } else if (key === "p") {
        event.preventDefault();
        const nextGame = toggleGame(gameRef.current);
        gameRef.current = nextGame;
        setGame(nextGame);
      } else if (key === "r") {
        event.preventDefault();
        const nextGame = createInitialGame();
        gameRef.current = nextGame;
        setGame(nextGame);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function updateGame(nextGame) {
    gameRef.current = nextGame;
    setGame(nextGame);
  }

  function performAction(action) {
    updateGame(applyAction(gameRef.current, action));
  }

  function startOrPause() {
    updateGame(toggleGame(gameRef.current));
  }

  function restart() {
    updateGame(createInitialGame());
  }

  const activeCells = new Set(
    getPieceCells(game.active)
      .filter(({ y }) => y >= 0)
      .map(({ x, y }) => y * BOARD_WIDTH + x),
  );
  const ghostCells = new Set(
    getPieceCells(getGhostPiece(game))
      .filter(({ y }) => y >= 0)
      .map(({ x, y }) => y * BOARD_WIDTH + x),
  );
  const nextCells = new Set(
    getPieceCells(
      game.queue[0] ? { type: game.queue[0], x: 0, y: 0, rotation: 0 } : null,
    ).map(({ x, y }) => y * 4 + x),
  );
  const statusMessage = {
    ready: `Pronto para jogar. Complete ${LINES_TO_WIN} linhas para vencer.`,
    playing: `Pontuação: ${game.score}. Linhas: ${game.lines} de ${LINES_TO_WIN}.`,
    paused: `Jogo pausado. Pontuação: ${game.score}.`,
    over: `Fim de jogo. Pontuação final: ${game.score}.`,
    won: `Você venceu! Pontuação final: ${game.score}.`,
  }[game.status];
  const startButtonLabel = {
    ready: "Iniciar partida",
    playing: "Pausar",
    paused: "Continuar",
    over: "Jogar novamente",
    won: "Jogar novamente",
  }[game.status];

  return (
    <section className="tetris-game" aria-labelledby="tetris-title">
      <div className="tetris-game__heading">
        <p className="playtime__eyebrow">Jogo rápido</p>
        <h1 className="tetris-game__title" id="tetris-title">
          Tetris
        </h1>
        <p className="tetris-game__description">
          Complete linhas para pontuar. Chegue a 150 linhas sem deixar as peças
          alcançarem o topo.
        </p>
      </div>

      <details className="tetris-game__rules">
        <summary>Regras e pontuação</summary>
        <p>
          O tabuleiro tem 10 colunas e 20 linhas. Cada peça tem quatro blocos;
          limpe 1, 2, 3 ou 4 linhas para ganhar 100, 300, 500 ou 800 pontos por
          nível. Limpezas consecutivas dão bônus de combo.
        </p>
      </details>

      <p className="tetris-game__status" role="status" aria-live="polite">
        {statusMessage}
      </p>

      <div className="tetris-game__layout">
        <div className="tetris-game__play-area">
          <div
            className="tetris-game__board"
            role="group"
            aria-label="Tabuleiro de Tetris com 10 colunas e 20 linhas"
            aria-describedby="tetris-instructions"
            tabIndex={0}
          >
            {boardCells.map(({ x, y }, index) => {
              const pieceType = game.board[y][x];
              const isActive = activeCells.has(index);
              const isGhost = ghostCells.has(index);
              const cellType = pieceType
                ? pieceType
                : isActive
                  ? game.active?.type
                  : isGhost
                    ? game.active?.type
                    : null;
              const cellClass = [
                "tetris-game__cell",
                cellType && `tetris-game__cell--${cellType.toLowerCase()}`,
                isActive && "tetris-game__cell--active",
                !pieceType &&
                  !isActive &&
                  isGhost &&
                  "tetris-game__cell--ghost",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <span
                  aria-hidden="true"
                  className={cellClass}
                  key={`${x}-${y}`}
                />
              );
            })}
          </div>

          <aside
            className="tetris-game__sidebar"
            aria-label="Próxima peça e estatísticas"
          >
            <div className="tetris-game__next">
              <h2>Próxima peça</h2>
              <div
                className="tetris-game__preview"
                role="img"
                aria-label={`Próxima peça: ${pieceNames[game.queue[0]]}`}
              >
                {Array.from({ length: 16 }, (_, index) => {
                  const isPiece = nextCells.has(index);
                  const typeClass = isPiece
                    ? ` tetris-game__cell--${game.queue[0].toLowerCase()}`
                    : "";
                  return (
                    <span
                      aria-hidden="true"
                      className={`tetris-game__preview-cell${typeClass}`}
                      key={index}
                    />
                  );
                })}
              </div>
            </div>

            <dl className="tetris-game__stats">
              <div>
                <dt>Pontos</dt>
                <dd>{game.score}</dd>
              </div>
              <div>
                <dt>Linhas</dt>
                <dd>
                  {game.lines}/{LINES_TO_WIN}
                </dd>
              </div>
              <div>
                <dt>Nível</dt>
                <dd>{game.level}</dd>
              </div>
            </dl>
          </aside>
        </div>

        <p className="tetris-game__instructions" id="tetris-instructions">
          Setas ou A/D movem; ↓ ou S desce; ↑, W ou X gira; Z gira para o outro
          lado; Espaço derruba; P pausa; R reinicia.
        </p>

        <div
          className="tetris-game__touch-controls"
          role="group"
          aria-label="Controles táteis do Tetris"
        >
          {controlButtons.map(({ action, label, icon }) => (
            <button
              className={`tetris-game__control tetris-game__control--${action}`}
              type="button"
              key={action}
              aria-label={label}
              disabled={game.status !== "playing"}
              onClick={() => performAction(action)}
            >
              {icon}
            </button>
          ))}
        </div>

        <div className="tetris-game__actions">
          <button
            className="tetris-game__button tetris-game__button--primary"
            type="button"
            onClick={startOrPause}
          >
            {startButtonLabel}
          </button>
          <button
            className="tetris-game__button"
            type="button"
            onClick={restart}
          >
            Reiniciar
          </button>
        </div>
      </div>
    </section>
  );
}
