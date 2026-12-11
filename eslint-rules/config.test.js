import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { ESLint } from "eslint";
import { htmlCommentLines } from "./check-html-comments.js";

const repositoryRoot = new URL("..", import.meta.url);
const packageJson = JSON.parse(readFileSync(new URL("package.json", repositoryRoot), "utf8"));

describe("repository ESLint config", () => {
  const eslint = new ESLint({
    cwd: repositoryRoot.pathname,
    overrideConfigFile: "eslint.config.js",
  });

  it("ignores inline directives, so a file cannot switch the comment rule off", async () => {
    const [result] = await eslint.lintText(
      "/* eslint-disable */\nexport const answer = 42; // hidden\n",
      { filePath: "eslint-rules/inline-directive-fixture.js" },
    );

    const commentReports = result.messages.filter(
      (message) => message.ruleId === "local/no-comments",
    );
    assert.equal(commentReports.length, 2);
    assert.ok(
      result.messages.some(
        (message) => message.ruleId === null && /noInlineConfig/.test(message.message),
      ),
    );
  });
});

describe("repository ESLint config coverage", () => {
  const eslint = new ESLint({
    cwd: repositoryRoot.pathname,
    overrideConfigFile: "eslint.config.js",
  });

  for (const extension of ["js", "jsx", "mjs", "cjs"]) {
    it(`lints .${extension} files rather than skipping them`, async () => {
      const [result] = await eslint.lintText("export const answer = 42; // hidden\n", {
        filePath: `eslint-rules/coverage-fixture.${extension}`,
      });

      assert.ok(result.messages.some((message) => message.ruleId === "local/no-comments"));
    });
  }
});

describe("lint script", () => {
  const lint = packageJson.scripts.lint;

  it("uses only the root config, so a nested eslint.config.js cannot switch rules off", () => {
    assert.match(lint, /eslint --config eslint\.config\.js /);
  });

  it("fails on warnings, including files ESLint skipped for having no matching config", () => {
    assert.match(lint, /--max-warnings 0/);
  });

  it("also checks HTML files for comments", () => {
    assert.match(lint, /node eslint-rules\/check-html-comments\.js/);
  });
});

describe("htmlCommentLines", () => {
  it("finds comments and ignores the doctype", () => {
    const html = "<!doctype html>\n<html>\n  <!-- note -->\n</html>\n";

    assert.deepEqual(htmlCommentLines(html), [{ line: 3, text: "  <!-- note -->" }]);
  });
});
