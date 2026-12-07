import { runBundledTest } from "./test-runner.utility.mjs";

await runBundledTest({
  input: "testing/project-billing.test.ts",
  output: "project-billing.test.mjs",
});
