import { describe, expect, it } from "vitest";
import {
  advanceGame,
  applyAction,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  createInitialGame,
  createPieceBag,
  getGravityInterval,
  getPieceCells,
  hardDrop,
  rotatePiece,
} from "../app/passa-tempo/tetris/tetris-logic.mjs";

function createTestGame({ active, board, queue = ["O", "T"] }) {
  return {
    ...createInitialGame(() => 0),
    active,
    board:
      board ??
      Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null)),
    queue,
    status: "playing",
  };
}

describe("regras do Tetris", () => {
  it("usa um saco com uma peça de cada tipo", () => {
    const bag = createPieceBag(() => 0);

    expect(bag).toHaveLength(7);
    expect(new Set(bag).size).toBe(7);
  });

  it("mantém quatro minos ao girar uma peça", () => {
    const game = createInitialGame(() => 0);
    const cells = getPieceCells({
      ...game.active,
      rotation: 1,
    });

    expect(cells).toHaveLength(4);
    expect(new Set(cells.map(({ x, y }) => `${x},${y}`)).size).toBe(4);
  });

  it("limita o movimento à largura do tabuleiro", () => {
    const game = createTestGame({
      active: { type: "O", x: 0, y: 0, rotation: 0 },
    });
    const moved = applyAction(game, "left");

    expect(moved.active.x).toBe(-1);
    expect(applyAction(moved, "left")).toBe(moved);
  });

  it("usa um wall kick para girar sem atravessar um bloco", () => {
    const board = Array.from({ length: BOARD_HEIGHT }, () =>
      Array(BOARD_WIDTH).fill(null),
    );
    board[7][4] = "J";
    const game = createTestGame({
      active: { type: "T", x: 3, y: 5, rotation: 0 },
      board,
    });

    const rotated = rotatePiece(game, 1);

    expect(rotated.active.rotation).toBe(1);
    expect(rotated.active.x).toBe(2);
  });

  it("aplica a gravidade sem pontuar e pontua a descida manual", () => {
    const game = createTestGame({
      active: { type: "O", x: 3, y: 0, rotation: 0 },
    });

    expect(advanceGame(game).score).toBe(0);
    expect(applyAction(game, "soft-drop").score).toBe(1);
    expect(getGravityInterval(2)).toBeLessThan(getGravityInterval(1));
  });

  it("limpa uma linha completa e concede a pontuação padrão", () => {
    const board = Array.from({ length: BOARD_HEIGHT }, () =>
      Array(BOARD_WIDTH).fill(null),
    );
    board[BOARD_HEIGHT - 1] = Array(BOARD_WIDTH).fill("Z");
    for (let x = 3; x <= 6; x += 1) {
      board[BOARD_HEIGHT - 1][x] = null;
    }

    const game = createTestGame({
      active: { type: "I", x: 3, y: BOARD_HEIGHT - 2, rotation: 0 },
      board,
    });
    const cleared = hardDrop(game, () => 0);

    expect(cleared.lines).toBe(1);
    expect(cleared.score).toBe(100);
    expect(cleared.board[BOARD_HEIGHT - 1].every((cell) => cell === null)).toBe(
      true,
    );
  });

  it("bonifica limpezas consecutivas com um combo", () => {
    const board = Array.from({ length: BOARD_HEIGHT }, () =>
      Array(BOARD_WIDTH).fill(null),
    );
    board[BOARD_HEIGHT - 1] = Array(BOARD_WIDTH).fill("Z");
    for (let x = 3; x <= 6; x += 1) {
      board[BOARD_HEIGHT - 1][x] = null;
    }

    const firstGame = createTestGame({
      active: { type: "I", x: 3, y: BOARD_HEIGHT - 2, rotation: 0 },
      board,
    });
    const afterFirstClear = hardDrop(firstGame, () => 0);
    const secondBoard = Array.from({ length: BOARD_HEIGHT }, () =>
      Array(BOARD_WIDTH).fill(null),
    );
    secondBoard[BOARD_HEIGHT - 1] = Array(BOARD_WIDTH).fill("Z");
    for (let x = 3; x <= 6; x += 1) {
      secondBoard[BOARD_HEIGHT - 1][x] = null;
    }

    const afterSecondClear = hardDrop(
      {
        ...afterFirstClear,
        active: { type: "I", x: 3, y: BOARD_HEIGHT - 2, rotation: 0 },
        board: secondBoard,
      },
      () => 0,
    );

    expect(afterSecondClear.score).toBe(250);
    expect(afterSecondClear.combo).toBe(1);
  });

  it("concede bônus de Tetris ao remover quatro linhas de uma vez", () => {
    const board = Array.from({ length: BOARD_HEIGHT }, () =>
      Array(BOARD_WIDTH).fill(null),
    );
    for (let y = BOARD_HEIGHT - 4; y < BOARD_HEIGHT; y += 1) {
      board[y] = Array(BOARD_WIDTH).fill("Z");
      board[y][4] = null;
    }

    const game = createTestGame({
      active: { type: "I", x: 2, y: BOARD_HEIGHT - 4, rotation: 1 },
      board,
    });
    const cleared = hardDrop(game, () => 0);

    expect(cleared.lines).toBe(4);
    expect(cleared.score).toBe(800);
  });

  it("encerra a maratona ao completar 150 linhas", () => {
    const board = Array.from({ length: BOARD_HEIGHT }, () =>
      Array(BOARD_WIDTH).fill(null),
    );
    board[BOARD_HEIGHT - 1] = Array(BOARD_WIDTH).fill("Z");
    for (let x = 3; x <= 6; x += 1) {
      board[BOARD_HEIGHT - 1][x] = null;
    }

    const game = {
      ...createTestGame({
        active: { type: "I", x: 3, y: BOARD_HEIGHT - 2, rotation: 0 },
        board,
      }),
      lines: 149,
      level: 15,
    };

    const completed = hardDrop(game, () => 0);

    expect(completed.status).toBe("won");
    expect(completed.lines).toBe(150);
  });

  it("encerra a partida quando a peça não consegue entrar no tabuleiro", () => {
    const board = Array.from({ length: BOARD_HEIGHT }, () =>
      Array(BOARD_WIDTH).fill(null),
    );
    board[0] = Array(BOARD_WIDTH).fill("T");
    const game = createTestGame({
      active: { type: "O", x: 3, y: -1, rotation: 0 },
      board,
    });

    expect(advanceGame(game).status).toBe("over");
  });
});
