import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "edge-runtime",
        server: { deps: { inline: ["convex-test"] } },
        globals: true,
    },
    // Enable Vite features for tests
    define: {
        "import.meta.vitest": "undefined",
    },
});