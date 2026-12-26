import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersCacheConfig } from "@vinext/cloudflare/cache/config";

const cache = await createWorkersCacheConfig();

// chiendavid.com's zone lives in the "replier" account, and a Worker can only take a custom
// domain from a zone in its own account, so production deploys there. `--env david` deploys
// the same Worker to the "david" account on workers.dev.
const accounts = {
  production: "d420b3d6507072b7b6bcb6b71ca3c539", // replier
  david: "6aaba28d6806382eaddb6be5f45fa0df",
};

export default defineConfig(({ mode }) => {
  const isDavid = mode === "david";

  return {
    accountId: isDavid ? accounts.david : accounts.production,
    worker: defineWorker({
      ...cache,
      name: "chiendavid-com",
      entrypoint: "vinext/server/fetch-handler",
      compatibilityDate: "2026-12-26",
      // www is redirected to the apex by a zone redirect rule before it reaches the Worker.
      ...(isDavid ? {} : { domains: ["chiendavid.com", "www.chiendavid.com"] }),
      assets: {
        htmlHandling: "none",
        notFoundHandling: "none",
        runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
      },
      env: {
        ...cache.env,
        ASSETS: bindings.assets(),
        IMAGES: bindings.images(),
        // Read via process.env in lib/github.ts; set with the cf CLI, never committed.
        GITHUB_TOKEN: bindings.secret(),
      },
    }),
  };
});
