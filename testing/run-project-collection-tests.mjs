import { runBundledTest } from "./test-runner.utility.mjs";

await runBundledTest({
  input: "testing/project-collection.test.ts",
  output: "project-collection.test.mjs",
});
