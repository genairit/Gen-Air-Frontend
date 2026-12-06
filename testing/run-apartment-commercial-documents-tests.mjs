import { runBundledTest } from "./test-runner.utility.mjs";
import { loadingAnimationTestPlugin } from "./loading-animation.test-plugin.mjs";

await runBundledTest({
  input: "testing/apartment-commercial-documents.test.tsx",
  output: "apartment-commercial-documents.test.mjs",
  external: ["@tanstack/react-query", "react-router-dom"],
  plugins: [loadingAnimationTestPlugin],
});
