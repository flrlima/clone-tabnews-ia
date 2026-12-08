import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.mjs"],
    // Os testes sobem o build de produção do Next, então os timeouts precisam
    // cobrir o boot do servidor.
    testTimeout: 30_000,
    hookTimeout: 120_000,
  },
});
