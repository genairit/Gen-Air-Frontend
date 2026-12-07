import { runBundledTest } from "./test-runner.utility.mjs";

await runBundledTest({
  input: "testing/global-search.test.ts",
  output: "global-search.test.mjs",
});
