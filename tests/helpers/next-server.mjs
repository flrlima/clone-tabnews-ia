import { createServer } from "node:http";
import next from "next";

/**
 * Sobe o build de produção do Next em uma porta livre, dentro do processo de
 * teste, para que o encerramento no fim da suíte seja determinístico.
 */
export async function startNextServer({ dir = process.cwd() } = {}) {
  const app = next({ dev: false, dir });
  await app.prepare();

  const handle = app.getRequestHandler();
  const server = createServer((request, response) => handle(request, response));

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const { port } = server.address();

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: async () => {
      if (!server.listening) return;

      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
