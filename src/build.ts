/** Command line: node src/build.ts <input.json> <output.json> */
import { createHash } from "node:crypto";
import { readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { buildStory, InputError, LIMITS } from "./story.ts";

const [input, output] = process.argv.slice(2);
try {
  if (!input || !output) throw new InputError("Usage: node src/build.ts <input.json> <output.json>");
  const info = statSync(input);
  if (!info.isFile()) throw new InputError("The input is not a regular file.");
  if (info.size > LIMITS.bytes) throw new InputError(`The input is larger than ${LIMITS.bytes} bytes.`);
  // Compare the files, not the path text: a link or a change of letter case can name the input again.
  const target = statSync(output, { throwIfNoEntry: false });
  if (target && target.dev === info.dev && target.ino === info.ino) throw new InputError("Input and output must be different files.");
  const bytes = readFileSync(input);
  let content: string;
  try {
    content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new InputError("The input is not valid UTF-8.");
  }
  // A day of slack: a filing made today in India can be a day ahead of UTC.
  const latest = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const story = buildStory(content, createHash("sha256").update(bytes).digest("hex"), latest);
  // Write then rename, so a failure never leaves half a file.
  // "wx" refuses to write over any existing file.
  const temp = `${output}.${process.pid}.tmp`;
  try {
    writeFileSync(temp, JSON.stringify(story, null, 2) + "\n", { flag: "wx" });
    renameSync(temp, output);
  } catch (e) {
    // A file that "wx" refused to write over is not ours to remove.
    const { code, syscall } = e as { code?: string; syscall?: string };
    if (!(code === "EEXIST" && syscall === "open")) rmSync(temp, { force: true });
    throw e;
  }
  console.log(`${story.events.length} events, ${story.years.length} years, ${story.issues.length} issues, ${story.rejected.length} rejected -> ${output}`);
} catch (e) {
  console.error(`Build stopped: ${(e as Error).message}`);
  process.exitCode = 1;
}
