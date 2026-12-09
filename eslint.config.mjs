import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "node_modules/**",
    "next-env.d.ts",
    // Unrouted archives of earlier page designs.
    "src/app/home/home.legacy.js",
    "src/app/landing/landing_rebuilt.js",
  ]),
]);
