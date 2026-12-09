export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const LINES_TO_WIN = 150;

const pieceCells = {
  I: [
    [0, 1],
    [1, 1],
    [2, 1],
    [3, 1],
  ],
  J: [
    [0, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  L: [
    [2, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  O: [
    [1, 0],
    [2, 0],
    [1, 1],
    [2, 1],
  ],
  S: [
    [1, 0],
    [2, 0],
    [0, 1],
    [1, 1],
  ],
  T: [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  Z: [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 1],
  ],
};

const rotationKicks = {
  "0>1": [
    [0, 0],
    [-1, 0],
    [-1, -1],
    [0, 2],
    [-1, 2],
  ],
  "1>0": [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, -2],
    [1, -2],
  ],
  "1>2": [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, -2],
    [1, -2],
  ],
  "2>1": [
    [0, 0],
    [-1, 0],
    [-1, -1],
    [0, 2],
    [-1, 2],
  ],
  "2>3": [
    [0, 0],
    [1, 0],
    [1, -1],
    [0, 2],
    [1, 2],
  ],
  "3>2": [
    [0, 0],
    [-1, 0],
    [-1, 1],
    [0, -2],
    [-1, -2],
  ],
  "3>0": [
    [0, 0],
    [-1, 0],
    [-1, 1],
    [0, -2],
    [-1, -2],
  ],
  "0>3": [
    [0, 0],
    [1, 0],
    [1, -1],
    [0, 2],
    [1, 2],
  ],
};

const iRotationKicks = {
  "0>1": [
    [0, 0],
    [-2, 0],
    [1, 0],
    [-2, 1],
    [1, -2],
  ],
  "1>0": [
    [0, 0],
    [2, 0],
    [-1, 0],
    [2, -1],
    [-1, 2],
  ],
  "1>2": [
    [0, 0],
    [-1, 0],
    [2, 0],
    [-1, -2],
    [2, 1],
  ],
  "2>1": [
    [0, 0],
    [1, 0],
    [-2, 0],
    [1, 2],
    [-2, -1],
  ],
  "2>3": [
    [0, 0],
    [2, 0],
    [-1, 0],
    [2, -1],
    [-1, 2],
  ],
  "3>2": [
    [0, 0],
    [-2, 0],
    [1, 0],
    [-2, 1],
    [1, -2],
  ],
  "3>0": [
    [0, 0],
    [1, 0],
    [-2, 0],
    [1, 2],
    [-2, -1],
  ],
  "0>3": [
    [0, 0],
    [-1, 0],
    [2, 0],
    [-1, -2],
    [2, 1],
  ],
};

const lineScores = [0, 100, 300, 500, 800];

export function createPieceBag(random = Math.random) {
  const bag = Object.keys(pieceCells);

  for (let index = bag.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [bag[index], bag[swapIndex]] = [bag[swapIndex], bag[index]];
  }

  return bag;
}

function createPiece(type) {
  return { type, x: 3, y: -1, rotation: 0 };
}

export function getPieceCells(piece) {
  if (!piece) {
    return [];
  }

  return pieceCells[piece.type].map(([initialX, initialY]) => {
    let x = initialX;
    let y = initialY;
    const rotationSize = piece.type === "I" ? 3 : 2;

    if (piece.type !== "O") {
      for (let turn = 0; turn < piece.rotation; turn += 1) {
        [x, y] = [rotationSize - y, x];
      }
    }

    return { x: x + piece.x, y: y + piece.y };
  });
}

function canPlace(board, piece) {
  return getPieceCells(piece).every(
    ({ x, y }) =>
      x >= 0 && x < BOARD_WIDTH && y < BOARD_HEIGHT && (y < 0 || !board[y][x]),
  );
}

export function createInitialGame(random = Math.random) {
  const queue = createPieceBag(random);
  const active = createPiece(queue.shift());

  return {
    board: Array.from({ length: BOARD_HEIGHT }, () =>
      Array(BOARD_WIDTH).fill(null),
    ),
    active,
    queue,
    score: 0,
    lines: 0,
    level: 1,
    combo: -1,
    status: "ready",
  };
}

export function getGravityInterval(level) {
  return Math.max(100, 800 - (level - 1) * 60);
}

function lockPiece(game, piece, dropBonus, random) {
  const cells = getPieceCells(piece);
  if (cells.some(({ y }) => y < 0)) {
    return { ...game, active: null, status: "over" };
  }

  const lockedBoard = game.board.map((row) => [...row]);
  for (const { x, y } of cells) {
    lockedBoard[y][x] = piece.type;
  }

  const remainingRows = lockedBoard.filter((row) => !row.every(Boolean));
  const clearedLines = BOARD_HEIGHT - remainingRows.length;
  const board = [
    ...Array.from({ length: clearedLines }, () =>
      Array(BOARD_WIDTH).fill(null),
    ),
    ...remainingRows,
  ];
  const combo = clearedLines > 0 ? game.combo + 1 : -1;
  const lineBonus =
    lineScores[clearedLines] * game.level +
    Math.max(0, combo) * 50 * game.level;
  const score = game.score + dropBonus + lineBonus;
  const lines = game.lines + clearedLines;
  const level = Math.floor(lines / 10) + 1;
  const nextGame = {
    ...game,
    board,
    active: null,
    combo,
    score,
    lines,
    level,
  };

  if (lines >= LINES_TO_WIN) {
    return { ...nextGame, status: "won" };
  }

  const queue = [...game.queue];
  if (queue.length === 0) {
    queue.push(...createPieceBag(random));
  }
  const active = createPiece(queue.shift());
  if (queue.length === 0) {
    queue.push(...createPieceBag(random));
  }

  return {
    ...nextGame,
    active,
    queue,
    status: canPlace(board, active) ? game.status : "over",
  };
}

export function movePiece(
  game,
  dx,
  dy,
  random = Math.random,
  scoreSoftDrop = false,
) {
  if (game.status !== "playing") {
    return game;
  }

  const movedPiece = {
    ...game.active,
    x: game.active.x + dx,
    y: game.active.y + dy,
  };
  if (canPlace(game.board, movedPiece)) {
    return {
      ...game,
      active: movedPiece,
      score: game.score + (scoreSoftDrop && dy > 0 ? 1 : 0),
    };
  }

  return dy > 0 ? lockPiece(game, game.active, 0, random) : game;
}

export function rotatePiece(game, direction, random = Math.random) {
  if (game.status !== "playing" || game.active.type === "O") {
    return game;
  }

  const from = game.active.rotation;
  const to = (from + direction + 4) % 4;
  const key = `${from}>${to}`;
  const kickTable = game.active.type === "I" ? iRotationKicks : rotationKicks;

  for (const [offsetX, offsetY] of kickTable[key]) {
    const rotatedPiece = {
      ...game.active,
      x: game.active.x + offsetX,
      y: game.active.y + offsetY,
      rotation: to,
    };
    if (canPlace(game.board, rotatedPiece)) {
      return { ...game, active: rotatedPiece };
    }
  }

  return game;
}

export function hardDrop(game, random = Math.random) {
  if (game.status !== "playing") {
    return game;
  }

  let droppedPiece = game.active;
  let distance = 0;
  while (canPlace(game.board, { ...droppedPiece, y: droppedPiece.y + 1 })) {
    droppedPiece = { ...droppedPiece, y: droppedPiece.y + 1 };
    distance += 1;
  }

  return lockPiece(game, droppedPiece, distance * 2, random);
}

export function applyAction(game, action, random = Math.random) {
  switch (action) {
    case "left":
      return movePiece(game, -1, 0, random);
    case "right":
      return movePiece(game, 1, 0, random);
    case "soft-drop":
      return movePiece(game, 0, 1, random, true);
    case "rotate":
      return rotatePiece(game, 1, random);
    case "rotate-counterclockwise":
      return rotatePiece(game, -1, random);
    case "hard-drop":
      return hardDrop(game, random);
    default:
      return game;
  }
}

export function advanceGame(game, random = Math.random) {
  if (game.status !== "playing") {
    return game;
  }

  return movePiece(game, 0, 1, random);
}

export function getGhostPiece(game) {
  if (!game.active) {
    return null;
  }

  let ghost = game.active;
  while (canPlace(game.board, { ...ghost, y: ghost.y + 1 })) {
    ghost = { ...ghost, y: ghost.y + 1 };
  }

  return ghost;
}
