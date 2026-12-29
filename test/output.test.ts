import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Ajv2020 } from "ajv/dist/2020.js";
import { real, run } from "./helpers.ts";

const at = (p: string) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const validate = new Ajv2020({ allErrors: true, strict: false }).compile(JSON.parse(readFileSync(at("schema/company-story.schema.json"), "utf8")));

test("output matches the published schema", () => {
  for (const story of [real(), run([])]) assert.ok(validate(story), JSON.stringify(validate.errors));
  assert.ok(!validate({ ...real(), extra: 1 }), "schema must reject unknown keys");
});

test("committed output is exactly what a fresh build produces", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  try {
    const out = join(dir, "out.json");
    execFileSync(process.execPath, [at("src/build.ts"), at("data/raw/filings.json"), out]);
    assert.equal(readFileSync(out, "utf8"), readFileSync(at("data/out/company-story.json"), "utf8"));
  } finally { rmSync(dir, { recursive: true }); }
});

test("a failed build leaves the previous output untouched", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  try {
    const out = join(dir, "out.json");
    writeFileSync(out, "previous");
    for (const [name, body] of [["bad.json", "{"], ["utf8.json", Buffer.from([0x7b, 0xff, 0x7d])], ["big.json", " ".repeat(5 * 1024 * 1024 + 1)]] as const) {
      writeFileSync(join(dir, name), body);
      const r = spawnSync(process.execPath, [at("src/build.ts"), join(dir, name), out], { encoding: "utf8" });
      assert.equal(r.status, 1, name);
      assert.match(r.stderr, /Build stopped/);
      assert.equal(readFileSync(out, "utf8"), "previous");
    }
  } finally { rmSync(dir, { recursive: true }); }
});

test("the build refuses to overwrite its own input", () => {
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  try {
    const file = join(dir, "in.json");
    const body = JSON.stringify({ company: "C", filings: [] });
    writeFileSync(file, body);
    const r = spawnSync(process.execPath, [at("src/build.ts"), file, `${dir}/./in.json`], { encoding: "utf8" });
    assert.equal(r.status, 1);
    assert.equal(readFileSync(file, "utf8"), body);
  } finally { rmSync(dir, { recursive: true }); }
});

test("5: the import shown in the interface doc type-checks", () => {
  const snippet = /```ts\n([\s\S]*?)```/.exec(readFileSync(at("docs/INTERFACE.md"), "utf8"))?.[1];
  assert.ok(snippet, "INTERFACE.md needs a ts code block");
  const dir = mkdtempSync(join(tmpdir(), "story-"));
  try {
    writeFileSync(join(dir, "package.json"), '{"type":"module"}');
    for (const [from, to] of [["src/types.ts", "types.ts"], ["data/out/company-story.json", "company-story.json"]] as const)
      writeFileSync(join(dir, to), readFileSync(at(from)));
    writeFileSync(join(dir, "use.ts"), snippet);
    const r = spawnSync(process.execPath, [at("node_modules/typescript/bin/tsc"), "--ignoreConfig", "--noEmit", "--strict", "--module", "nodenext",
      "--target", "es2024", "--resolveJsonModule", "--allowImportingTsExtensions", join(dir, "use.ts")], { encoding: "utf8" });
    assert.equal(r.status, 0, r.stdout);
  } finally { rmSync(dir, { recursive: true }); }
});

test("8: codes, reasons and caveats are closed lists, and all are documented", () => {
  const defs = JSON.parse(readFileSync(at("schema/company-story.schema.json"), "utf8")).$defs;
  const doc = readFileSync(at("docs/INTERFACE.md"), "utf8");
  for (const name of ["issueCode", "reason", "caveat"]) {
    assert.ok(defs[name]?.enum?.length, `${name} is not an enum`);
    for (const v of defs[name].enum) assert.ok(doc.includes(`\`${v}\``), `${v} is not documented`);
  }
  const story = real();
  assert.ok(!validate({ ...story, issues: [{ ...story.issues[0]!, code: "NOPE" }] }));
});
