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
  });
});

describe("GET /rota-que-nao-existe", () => {
  it("responde 404", async () => {
    const response = await fetch(`${server.baseUrl}/esta-rota-nao-existe`);

    expect(response.status).toBe(404);
  });
});
