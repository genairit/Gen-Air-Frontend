import { runBundledTest } from "./test-runner.utility.mjs";

await runBundledTest({
  input: "testing/apartment-developer-order.test.ts",
  output: "apartment-developer-order.test.mjs",
});
