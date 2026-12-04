import assert from "node:assert/strict";
import test from "node:test";
import {
  parseIntegerList,
  parsePositiveInteger,
  updateQuestionSearchParams,
} from "./questionSearchParams.ts";

test("URL integers reject malformed and unsafe values", () => {
  assert.equal(parsePositiveInteger("2"), 2);
  for (const value of [null, "", "0", "-1", "01", "1.5", "1e2", "9007199254740992"]) {
    assert.equal(parsePositiveInteger(value), null);
  }
});

test("URL lists keep valid unique values in their original order", () => {
  assert.deepEqual(parseIntegerList("5,2,5,0,6,abc", 5), [5, 2]);
  assert.deepEqual(parseIntegerList("", 10), []);
});

test("updating filters preserves unrelated parameters and the previous URL", () => {
  const original = new URLSearchParams("page=2&keep=yes&skills=12");
  const next = updateQuestionSearchParams(original, { page: "", skills: "", rate: "2,5" });
  assert.deepEqual([...next.entries()], [["keep", "yes"], ["rate", "2,5"]]);
  assert.equal(original.toString(), "page=2&keep=yes&skills=12");
});
