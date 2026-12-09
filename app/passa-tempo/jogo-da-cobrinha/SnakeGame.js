"use client";

import { useEffect, useRef, useState } from "react";
import {
  advanceGame,
  changeDirection,
  createInitialGame,
  getTickInterval,
  GRID_SIZE,
} from "./snake-logic.mjs";

const boardCells = Array.from(
  { length: GRID_SIZE * GRID_SIZE },
  (_, index) => ({
    x: index % GRID_SIZE,
    y: Math.floor(index / GRID_SIZE),
  }),
);

const keyboardDirections = {
  ArrowUp: "up",
  ArrowRight: "right",
  ArrowDown: "down",
  ArrowLeft: "left",
  w: "up",
  d: "right",
  s: "down",
  a: "left",
};

const directionButtons = [
  { direction: "up", label: "Cima", icon: "↑", key: "W" },
  { direction: "left", label: "Esquerda", icon: "←", key: "A" },
  { direction: "right", label: "Direita", icon: "→", key: "D" },
  { direction: "down", label: "Baixo", icon: "↓", key: "S" },
];

const speedOptions = [
  { value: "slow", label: "Devagar" },
  { value: "medium", label: "Médio" },
  { value: "fast", label: "Rápido" },
  { value: "progressive", label: "Progressiva" },
];

function toggleGame(game) {
  if (game.status === "playing") {
    return { ...game, status: "paused" };
  }

  if (game.status === "over" || game.status === "won") {
    return { ...createInitialGame(game.speed), status: "playing" };
  }

  return { ...game, status: "playing" };
}

export default function SnakeGame() {
  const [game, setGame] = useState(createInitialGame);
  const gameRef = useRef(game);

  useEffect(() => {
    if (game.status !== "playing") {
      return undefined;
    }

    const timer = window.setInterval(
      () => {
        const nextGame = advanceGame(gameRef.current);
        if (nextGame !== gameRef.current) {
          gameRef.current = nextGame;
          setGame(nextGame);
        }
      },
      getTickInterval(game.speed, game.score),
    );

    return () => window.clearInterval(timer);
  }, [game.score, game.speed, game.status]);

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
      const direction = keyboardDirections[key];
      if (direction) {
        event.preventDefault();
        const nextGame = changeDirection(gameRef.current, direction);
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
        const nextGame = toggleGame(gameRef.current);
        gameRef.current = nextGame;
        setGame(nextGame);
      } else if (key === "p") {
        event.preventDefault();
        const nextGame = toggleGame(gameRef.current);
        gameRef.current = nextGame;
        setGame(nextGame);
      } else if (key === "r") {
        event.preventDefault();
        const nextGame = createInitialGame(gameRef.current.speed);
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

  function steer(direction) {
    updateGame(changeDirection(gameRef.current, direction));
  }

  function startOrPause() {
    updateGame(toggleGame(gameRef.current));
  }

  function restart() {
    updateGame(createInitialGame(gameRef.current.speed));
  }

  function chooseSpeed(speed) {
    updateGame(createInitialGame(speed));
  }

  const snakeCells = new Set(game.snake.map(({ x, y }) => y * GRID_SIZE + x));
  const headCell = game.snake[0].y * GRID_SIZE + game.snake[0].x;
  const foodCell = game.food ? game.food.y * GRID_SIZE + game.food.x : null;
  const statusMessage = {
    ready: "Pronto para jogar. Pressione iniciar.",
    playing: `Partida em andamento. Pontuação: ${game.score}.`,
    paused: `Partida pausada. Pontuação: ${game.score}.`,
    over: `Fim de jogo. Pontuação final: ${game.score}.`,
    won: `Você venceu! Pontuação: ${game.score}.`,
  }[game.status];
  const primaryActionLabel = {
    ready: "Iniciar partida",
    playing: "Pausar",
    paused: "Continuar",
    over: "Jogar novamente",
    won: "Jogar novamente",
  }[game.status];

  return (
    <section className="snake-game" aria-labelledby="snake-title">
      <div className="snake-game__heading">
        <p className="playtime__eyebrow">Jogo rápido</p>
        <h1 className="snake-game__title" id="snake-title">
          Jogo da cobrinha
        </h1>
        <p className="snake-game__description">
          Pegue as frutas, cresça e não bata nas paredes nem em você mesmo.
        </p>
      </div>

      <p className="snake-game__score" aria-label={`Pontuação: ${game.score}`}>
        Frutas: <strong>{game.score}</strong>
      </p>

      <fieldset className="snake-game__speeds">
        <legend>Velocidade da partida</legend>
        {speedOptions.map(({ value, label }) => (
          <label key={value}>
            <input
              type="radio"
              name="snake-speed"
              value={value}
              checked={game.speed === value}
              onChange={() => chooseSpeed(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {game.speed === "progressive" && (
        <p className="snake-game__speed-hint">
          Começa devagar e acelera a cada duas frutas.
        </p>
      )}

      <p className="snake-game__status" role="status" aria-live="polite">
        {statusMessage}
      </p>

      <div
        className="snake-game__board"
        role="group"
        aria-label="Tabuleiro do jogo da cobrinha"
        aria-describedby="snake-instructions"
        tabIndex={0}
      >
        {boardCells.map(({ x, y }, index) => {
          const isHead = index === headCell;
          const isSnake = snakeCells.has(index);
          const isFood = index === foodCell;
          const cellClass = isHead
            ? `snake-game__cell snake-game__cell--head snake-game__cell--head-${game.direction}`
            : isSnake
              ? "snake-game__cell snake-game__cell--body"
              : isFood
                ? "snake-game__cell snake-game__cell--food"
                : "snake-game__cell";

          return (
            <span aria-hidden="true" className={cellClass} key={`${x}-${y}`} />
          );
        })}
      </div>

      <p className="snake-game__instructions" id="snake-instructions">
        Use as setas ou W, A, S, D para mover. Espaço ou P pausa; R reinicia. No
        celular, use os botões direcionais.
      </p>

      <div className="snake-game__actions">
        <button
          className="snake-game__action snake-game__action--primary"
          type="button"
          onClick={startOrPause}
        >
          {primaryActionLabel}
        </button>
        <button className="snake-game__action" type="button" onClick={restart}>
          Reiniciar
        </button>
      </div>

      <div className="snake-game__dpad" aria-label="Controles direcionais">
        {directionButtons.map(({ direction, label, icon, key }) => (
          <button
            className={`snake-game__direction snake-game__direction--${direction}`}
            type="button"
            key={direction}
            aria-label={`Mover para ${label.toLowerCase()} com a tecla ${key}`}
            onClick={() => steer(direction)}
          >
            <span className="snake-game__direction-arrow" aria-hidden="true">
              {icon}
            </span>
            <kbd className="snake-game__direction-key" aria-hidden="true">
              {key}
            </kbd>
          </button>
        ))}
      </div>
    </section>
  );
}
