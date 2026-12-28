import { fileURLToPath } from "node:url";

export default {
  output: "standalone",
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false,
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
};
