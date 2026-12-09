import { describe, expect, it } from "vitest";
import {
  getComputerMove,
  getScoreResult,
} from "../app/passa-tempo/jogo-da-velha/game-logic.mjs";

describe("jogadas da máquina", () => {
  it("escolhe uma casa livre no nível fácil", () => {
    const board = ["X", "O", "X", "O", "X", null, "O", null, null];

    const move = getComputerMove(board, "O", "X", "easy");

    expect(board[move]).toBeNull();
  });

  it("vence quando tem uma jogada vencedora no nível médio", () => {
    const board = ["O", "O", null, "X", "X", null, null, null, null];

    expect(getComputerMove(board, "O", "X", "medium")).toBe(2);
  });

  it("bloqueia uma vitória imediata no nível médio", () => {
    const board = ["X", "X", null, "O", null, null, null, null, null];

    expect(getComputerMove(board, "O", "X", "medium")).toBe(2);
  });

  it("joga para vencer quando possível no nível difícil", () => {
    const board = ["X", "X", null, "O", "O", null, null, null, null];

    expect(getComputerMove(board, "X", "O", "hard")).toBe(2);
  });

  it("não deixa o jogador vencer na próxima jogada no nível difícil", () => {
    const board = ["O", "O", null, "X", null, null, "X", null, null];

    expect(getComputerMove(board, "X", "O", "hard")).toBe(2);
  });
});

describe("placar da sessão", () => {
  it("conta vitória de quem está jogando como você", () => {
    const board = ["X", "X", "X", "O", "O", null, null, null, null];

    expect(getScoreResult(board, "X")).toBe("you");
  });

  it("conta vitória do outro jogador", () => {
    const board = ["O", "O", "O", "X", "X", null, null, null, null];

    expect(getScoreResult(board, "X")).toBe("opponent");
  });

  it("conta empate apenas quando o tabuleiro está cheio", () => {
    const draw = ["X", "O", "X", "X", "O", "O", "O", "X", "X"];
    const unfinished = ["X", "O", "X", "X", "O", null, "O", "X", "X"];

    expect(getScoreResult(draw, "X")).toBe("draws");
    expect(getScoreResult(unfinished, "X")).toBeNull();
  });
});
