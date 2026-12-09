import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNextServer } from "./helpers/next-server.mjs";

let server;

beforeAll(async () => {
  server = await startNextServer();
});

afterAll(async () => {
  await server?.close();
});

describe("GET /", () => {
  it("responde 200 e mostra 'Em construção'", async () => {
    const response = await fetch(`${server.baseUrl}/`);

    expect(response.status).toBe(200);

    const html = await response.text();
    expect(html).toContain("Em construção");
    expect(html).toContain("Enquanto aguarda, que tal uma partida?");
    expect(html).toContain("Jogo da velha");
  });
});

describe("GET /passa-tempo/jogo-da-velha", () => {
  it("exibe o jogo da velha", async () => {
    const response = await fetch(`${server.baseUrl}/passa-tempo/jogo-da-velha`);

    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Tabuleiro do jogo da velha");
  });
});

describe("GET /passa-tempo/tetris", () => {
  it("exibe o tabuleiro e os controles de Tetris", async () => {
    const response = await fetch(`${server.baseUrl}/passa-tempo/tetris`);

    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain("Tabuleiro de Tetris com 10 colunas e 20 linhas");
    expect(html).toContain("Complete 150 linhas");
  });
});

describe("GET /rota-que-nao-existe", () => {
  it("responde 404", async () => {
    const response = await fetch(`${server.baseUrl}/esta-rota-nao-existe`);

    expect(response.status).toBe(404);
  });
});
