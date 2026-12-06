import { runBundledTest } from "./test-runner.utility.mjs";

await runBundledTest({
  input: "testing/apartment-commercial-cell.test.ts",
  output: "apartment-commercial-cell.test.mjs",
});
