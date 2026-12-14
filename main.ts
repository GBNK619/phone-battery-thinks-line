import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_TEXT =
  "You charge me to 100, drain me to 3%, then blame me for aging; I am not a battery, I am your emotional support percentage.";

function validateEntryText(text: string): void {
  if (text.length < 1 || text.length > 200) {
    throw new Error(
      `Entry text must be 1-200 characters, got ${text.length} characters`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("Entry text must not be only whitespace");
  }
  const wordCount = text.trim().split(/\s+/).length;
  if (wordCount > 25) {
    throw new Error(
      `Entry text must be at most 25 words, got ${wordCount} words`,
    );
  }
  const roundTripped = Buffer.from(text, "utf8").toString("utf8");
  if (roundTripped !== text) {
    throw new Error("Entry text does not survive a UTF-8 round-trip unchanged");
  }
}

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "out");
}

function main(): void {
  validateEntryText(ENTRY_TEXT);

  const outputDir = resolveOutputDir();
  mkdirSync(outputDir, { recursive: true });

  const outputPath = join(outputDir, "entry.txt");
  const expected = Buffer.from(ENTRY_TEXT, "utf8");
  writeFileSync(outputPath, ENTRY_TEXT, "utf8");

  const actual = readFileSync(outputPath);
  if (!actual.equals(expected)) {
    throw new Error(
      `entry.txt byte mismatch: expected ${expected.length} bytes, got ${actual.length} bytes`,
    );
  }

  console.log(`Wrote ${ENTRY_TEXT.length} characters to ${outputPath}`);
}

main();
