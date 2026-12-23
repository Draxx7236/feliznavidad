// Stops a build while src/content.ts still has placeholders or missing photos.
import { existsSync, readFileSync } from "node:fs";

const lines = readFileSync("src/content.ts", "utf8").split("\n");
const problems = [];
let comment = false;

lines.forEach((line, i) => {
  const text = line.trim();
  if (text.startsWith("/*")) comment = true;
  const skip = comment || text.startsWith("//");
  if (text.includes("*/")) comment = false;
  if (skip) return;
  if (line.includes("TODO")) problems.push(`line ${i + 1}: ${text}`);
  const photo = line.match(/photo:\s*["'`](.+?)["'`]/)?.[1];
  if (photo && !existsSync(`public/photos/${photo}`)) problems.push(`line ${i + 1}: public/photos/${photo} doesn't exist`);
});

if (problems.length) {
  console.log(`\nsrc/content.ts isn't finished yet:\n\n  ${problems.join("\n  ")}\n`);
  if (!process.env.ALLOW_TODO) process.exit(1);
} else console.log("Content is ready.");
