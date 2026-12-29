// The page's own helpers that need no browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { filedRows } from "../web/raw.ts";
import { HANDLED, anchor } from "../web/words.ts";
import { run, real } from "./helpers.ts";

test("every issue has a unique id that works in a link and a selector", () => {
  for (const s of [real(), run([{ id: "a b#:\\", form: "Odd", filed: "2020-01-01" }])]) {
    const ids = s.issues.map((i) => anchor(s, i.id));
    assert.ok(ids.length && ids.every((id) => /^[a-z]+-\d+$/.test(id)));
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("the as-filed view keeps each number's own text", () => {
  const [row] = filedRows('{"filings":[{"ref":12345678901234567,"amt":96.40,"big":1e400}]}');
  assert.equal(JSON.stringify(row), '{"ref":12345678901234567,"amt":96.40,"big":1e400}');
});

test("the page does not claim filings predate the company, or call a fall a jump", () => {
  assert.doesNotMatch(HANDLED.BEFORE_INCORPORATION[0], /company existed/);
  assert.doesNotMatch(HANDLED.LARGE_CHANGE[0], /jump/);
});

test("a hidden button stays hidden although buttons set their own display", () => {
  assert.match(readFileSync(new URL("../web/style.css", import.meta.url), "utf8"), /\.btn\[hidden\]\s*\{\s*display:\s*none/);
});
