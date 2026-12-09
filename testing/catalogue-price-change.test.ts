import {
  EMPTY_PRICE_CHANGE,
  toPriceChangeInput,
} from "../src/utilities/catalogue-price-change.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

test("a price change needs a filter and a sensible percent", () => {
  assert.deepEqual(toPriceChangeInput({ ...EMPTY_PRICE_CHANGE, percent: "5" }), {
    error: "יש לבחור סינון לפני שינוי מחירים",
  });
  assert.deepEqual(toPriceChangeInput({ ...EMPTY_PRICE_CHANGE, brand: "LG", percent: "0" }), {
    error: "אחוז לא תקין",
  });
  assert.deepEqual(toPriceChangeInput({ ...EMPTY_PRICE_CHANGE, brand: "LG", percent: "81" }), {
    error: "אחוז לא תקין",
  });
  assert.deepEqual(toPriceChangeInput({ ...EMPTY_PRICE_CHANGE, brand: "LG", percent: "abc" }), {
    error: "אחוז לא תקין",
  });
});

test("a valid draft becomes a request with only the chosen filters", () => {
  assert.deepEqual(
    toPriceChangeInput({
      ...EMPTY_PRICE_CHANGE,
      search: " קסטה ",
      percent: "-3,5",
      rounding: "ten",
    }),
    {
      input: {
        percent: -3.5,
        rounding: "ten",
        brand: undefined,
        system: undefined,
        category: undefined,
        search: "קסטה",
      },
    },
  );
});
