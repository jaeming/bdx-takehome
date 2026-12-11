import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function htmlCommentLines(text) {
  return text
    .split("\n")
    .map((line, index) => ({ line: index + 1, text: line }))
    .filter(({ text: line }) => line.includes("<!--"));
}

function trackedHtmlFiles() {
  return execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "*.html"], {
    encoding: "utf8",
  })
    .split("\n")
    .filter((file) => file.length > 0);
}

function main() {
  const findings = trackedHtmlFiles().flatMap((file) =>
    htmlCommentLines(readFileSync(file, "utf8")).map(({ line }) => `${file}:${line}`),
  );

  if (findings.length > 0) {
    console.error(
      `HTML comments are not allowed; record the intent in the README or a ticket:\n  ${findings.join("\n  ")}`,
    );
    process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
