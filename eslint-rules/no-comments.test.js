import { after, describe, it } from "node:test";
import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import noComments from "./no-comments.js";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;
RuleTester.afterAll = after;

const ruleTester = new RuleTester({
  languageOptions: { parser: tseslint.parser },
  linterOptions: { noInlineConfig: true },
});

const error = { messageId: "noComment" };
const templateError = { messageId: "noTemplateComment" };
const ignoredDirective = { message: /has no effect because you have 'noInlineConfig'/ };

ruleTester.run("no-comments", noComments, {
  valid: [
    "const answer = 42;",
    '/// <reference types="vite/client" />',
    'const url = "http://localhost:3001/palindromes";',
    "const pattern = /\\/\\/ not a comment/;",
    "const template = `// inside a template literal /* also not */`;",
  ],
  invalid: [
    { code: "const a = 1; // note", errors: [error] },
    { code: "/* block */ const a = 1;", errors: [error] },
    { code: "/**\n * JSDoc\n */\nfunction f(): void {}", errors: [error] },
    { code: "// TODO: later\nconst a = 1;", errors: [error] },
    { code: "// eslint-disable-next-line\nconst a = 1;", errors: [ignoredDirective, error] },
    { code: "/* eslint-disable */\nconst a = 1;", errors: [ignoredDirective, error] },
    { code: "// @ts-expect-error\nconst a: number = 'x';", errors: [error] },
    { code: "// @ts-ignore\nconst a = 1;", errors: [error] },
    { code: "/// <amd-module />\nconst a = 1;", errors: [error] },
    { code: "// const disabled = true;\nconst a = 1;", errors: [error] },
    { code: "const a = 1; // one\nconst b = 2; // two", errors: [error, error] },
    { code: "/// <reference anything goes: TODO hack\nconst a = 1;", errors: [error] },
    { code: 'const a = 1; /// <reference types="vite/client" />', errors: [error] },
    { code: "const view = html`<p>hi</p><!-- hidden note -->`;", errors: [templateError] },
    { code: "const view = html`<!-- prettier-ignore --><p   >x</p>`;", errors: [templateError] },
    { code: "const styles = css`:host { color: red; /* hack */ }`;", errors: [templateError] },
    { code: 'const icon = svg`<!-- note --><circle r="1" />`;', errors: [templateError] },
    {
      code: "const view = html`<p>${name}</p><!-- after an expression -->`;",
      errors: [templateError],
    },
  ],
});
