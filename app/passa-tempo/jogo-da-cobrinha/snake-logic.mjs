export const GRID_SIZE = 16;

const speedIntervals = {
  slow: 240,
  medium: 160,
  fast: 100,
};

const directions = {
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

const oppositeDirections = {
  up: "down",
  right: "left",
  down: "up",
  left: "right",
};

export function createInitialGame(speed = "slow") {
  return {
    snake: [
      { x: 5, y: 8 },
      { x: 4, y: 8 },
      { x: 3, y: 8 },
    ],
    direction: "right",
    food: { x: 11, y: 8 },
    score: 0,
    speed,
    status: "ready",
  };
}

export function getTickInterval(speed, score) {
  if (speed === "progressive") {
    return Math.max(75, 240 - Math.floor(score / 2) * 15);
  }

  return speedIntervals[speed] ?? speedIntervals.slow;
}

export function changeDirection(game, direction) {
  if (
    game.status === "over" ||
    game.status === "won" ||
    direction === game.direction ||
    oppositeDirections[game.direction] === direction
  ) {
    return game;
  }

  return { ...game, direction };
}

function findFoodPosition(snake, random) {
  const occupiedCells = new Set(snake.map(({ x, y }) => y * GRID_SIZE + x));
  const availableCells = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!occupiedCells.has(y * GRID_SIZE + x)) {
        availableCells.push({ x, y });
      }
    }
  }

  if (availableCells.length === 0) {
    return null;
  }

  return availableCells[Math.floor(random() * availableCells.length)];
}

export function advanceGame(game, random = Math.random) {
  if (game.status !== "playing") {
    return game;
  }

  const movement = directions[game.direction];
  const head = game.snake[0];
  const nextHead = { x: head.x + movement.x, y: head.y + movement.y };
  const ateFood = nextHead.x === game.food.x && nextHead.y === game.food.y;
  const bodyToCheck = ateFood ? game.snake : game.snake.slice(0, -1);
  const hitWall =
    nextHead.x < 0 ||
    nextHead.x >= GRID_SIZE ||
    nextHead.y < 0 ||
    nextHead.y >= GRID_SIZE;
  const hitSnake = bodyToCheck.some(
    (segment) => segment.x === nextHead.x && segment.y === nextHead.y,
  );

  if (hitWall || hitSnake) {
    return { ...game, status: "over" };
  }

  const snake = [nextHead, ...(ateFood ? game.snake : game.snake.slice(0, -1))];
  const score = game.score + Number(ateFood);

  if (snake.length === GRID_SIZE * GRID_SIZE) {
    return { ...game, snake, score, food: null, status: "won" };
  }

  return {
    ...game,
    snake,
    score,
    food: ateFood ? findFoodPosition(snake, random) : game.food,
  };
}
