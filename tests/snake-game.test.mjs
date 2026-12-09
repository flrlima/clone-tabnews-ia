import { describe, expect, it } from "vitest";
import {
  advanceGame,
  changeDirection,
  createInitialGame,
  getTickInterval,
  GRID_SIZE,
} from "../app/passa-tempo/jogo-da-cobrinha/snake-logic.mjs";

describe("lógica do jogo da cobrinha", () => {
  it("começa pausado com a cobra e a fruta no tabuleiro", () => {
    const game = createInitialGame();

    expect(game.status).toBe("ready");
    expect(game.snake).toHaveLength(3);
    expect(game.food).not.toBeNull();
  });

  it("permite escolher velocidades fixas ou progressiva", () => {
    expect(createInitialGame("fast").speed).toBe("fast");
    expect(getTickInterval("slow", 0)).toBe(240);
    expect(getTickInterval("medium", 0)).toBe(160);
    expect(getTickInterval("fast", 0)).toBe(100);
    expect(getTickInterval("progressive", 0)).toBe(240);
    expect(getTickInterval("progressive", 2)).toBeLessThan(240);
    expect(getTickInterval("progressive", 100)).toBe(75);
  });

  it("impede uma virada de 180 graus", () => {
    const game = { ...createInitialGame(), status: "playing" };

    expect(changeDirection(game, "left")).toBe(game);
    expect(changeDirection(game, "up").direction).toBe("up");
  });

  it("move a cobra uma casa por atualização", () => {
    const game = { ...createInitialGame(), status: "playing" };
    const nextGame = advanceGame(game);

    expect(nextGame.snake[0]).toEqual({ x: 6, y: 8 });
    expect(nextGame.snake).toHaveLength(3);
  });

  it("cresce e pontua quando come uma fruta", () => {
    const game = {
      ...createInitialGame(),
      status: "playing",
      snake: [{ x: 5, y: 5 }],
      direction: "right",
      food: { x: 6, y: 5 },
    };

    const nextGame = advanceGame(game, () => 0);

    expect(nextGame.snake).toHaveLength(2);
    expect(nextGame.score).toBe(1);
    expect(nextGame.food).not.toEqual(nextGame.snake[0]);
  });

  it("encerra a partida quando bate na parede", () => {
    const game = {
      ...createInitialGame(),
      status: "playing",
      snake: [{ x: GRID_SIZE - 1, y: 5 }],
      direction: "right",
    };

    expect(advanceGame(game).status).toBe("over");
  });
});
